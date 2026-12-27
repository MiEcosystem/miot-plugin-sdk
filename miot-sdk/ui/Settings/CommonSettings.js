import React, { Fragment, useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Entrance } from 'miot/Entrance';
import Host from 'miot/Host';
import Service from 'miot/Service';
import Device from 'miot/device/BasicDevice';
import { strings as I18n } from '../../resources';
import Section from './Section';
import ListItem from '../ListItem/ListItem';
import ChoiceDialog from '../Dialog/ChoiceDialog';
import getItems, { getAllAndDefaultOptions, delegatePress, useClicked } from './getItems';
import { getModelType } from '../../hooks/useModelType';
import useSpecPluginInfo from '../../hooks/useSpecPluginInfo';
import useCanUpgrade from '../../hooks/useCanUpgrade';
import useDeviceReplaceVisible, { openDeviceReplacePage } from '../../hooks/useDeviceReplace';
import useFreqCameraInfo from '../../hooks/useFreqCameraInfo';
import useFreqDeviceInfo from '../../hooks/useFreqDeviceInfo';
import useUsedOnMiHome, { switchUsedOnMiHome } from '../../hooks/useUsedOnMiHome';
import AutoOTAABTestHelper from '../../utils/autoota_abtest_helper';
import { showDeviceService } from "../../hooks/useDeviceService";
import useCariotDevice from "../../hooks/useCariotDevice";
import { ListItemWithSwitch } from 'mhui-rn';
import { Platform } from 'react-native';
import useDeviceRoomInfo from "../../hooks/useDeviceRoomInfo";
import { Component } from 'react';
let getInnerOptions = () => {
  return {
    deviceService: {
      exportKey: 'DEVICE_SERVICE',
      ownerOnly: true,
      isDefault: true,
      Component: () => {
        const [show, setDeviceService] = useState(false);
        const [sn, setSN] = useState(''); // 设备 SN（device-information/serial-no），取不到为 ''
        let countryCode = '';
        function getCountryCode() {
          return new Promise((resolve, reject) => {
            if (countryCode) {
              resolve(countryCode);
              return;
            }
            Service.getServerName().then(({ countryCode: mCountryCode }) => {
              countryCode = (mCountryCode || '').toLowerCase();
              resolve(countryCode);
            }).catch(reject);
          });
        }
        useEffect(() => {
          getCountryCode().then((countryCode) => {
            if (countryCode === 'cn') {
              showDeviceService().then((show) => {
                setDeviceService(show);
              }).catch((err) => {
                Service.smarthome.reportLog(Device.model, `showDeviceService error: ${ err }`);
              });
            }
          });
        }, []);
        // 获取设备 SN，用于跳转设备服务页时透传给原生
        useEffect(() => {
          Service.spec.getSpecByKey(Device.deviceID, { skey: 'device-information', pkey: 'serial-no' })
            .then((res) => {
              const target = res && res.length ? res[res.length - 1] : null;
              if (!target || !target.siid || !target.piid) {
                return;
              }
              return Service.spec.getPropertiesValue([{ did: Device.deviceID, siid: target.siid, piid: target.piid }])
                .then((vs) => {
                  const v = vs && vs[0];
                  if (v && v.code === 0 && v.value != null) {
                    setSN(String(v.value));
                  }
                });
            })
            .catch(() => {});
        }, []);
        return show ? (
          <ListItem
            key={ 'deviceService' }
            title={ I18n.deviceService }
            onPress={ () => {
              Host.ui.openDeviceServicePage({ did: Device.deviceID, sn: sn || '' });
            } }
            useNewType={ true }
            hideArrow={ false }
            showSeparator={ false }
          />
        ) : null;
      },
    },
    share: {
      exportKey: 'SHARE',
      ownerOnly: true,
      homeManagerAllowed: true,
      title: I18n.share,
      notTypes: ['3', '22'],
      Component: (params) => {
        const isCariotDevice = useCariotDevice();
        const [clicked, click] = useClicked('share');
        useEffect(() => {
          const shareParams = { 'did': Device.deviceID, 'device_model': Device.model,
            'mac': Device.mac, 'item_type': 'button', 'item_name': 'share_device_link_button' };
          // 设备共享曝光埋点
          if (Platform.OS === 'ios') {
            Service.smarthome.recordEvent("expose", 'plugin_homepage', 'plugin_setting', null, null, shareParams);
          } else {
            Service.smarthome.reportEventRefChannel("expose", shareParams);
          }
        }, []);
        return isCariotDevice ? null : (
          <ListItem
            key={ 'share' }
            title={ I18n.share }
            onPress={ delegatePress(() => {
              const shareParams = { 'did': Device.deviceID, 'device_model': Device.model,
                'mac': Device.mac, 'item_type': 'button', 'item_name': 'share_device_link_button' };
              // 设备共享点击埋点
              if (Platform.OS === 'ios') {
                Service.smarthome.recordEvent("click", 'plugin_homepage', 'plugin_setting', null, null, shareParams);
              } else {
                Service.smarthome.reportEventRefChannel("click", shareParams);
              }
              Host.ui.openShareDevicePage();
            }, params, 'share', click) }
            useNewType={ true }
            hideArrow={ false }
            showSeparator={ false }
          />
        );
      },
      validator: () => {
        // 0：用户可选共享权限 1：用户不可选共享权限 2：白名单 3：不支持共享
        return Device.deviceConfigInfo?.permission_control !== 3;
      },
    },
    ifttt: {
      exportKey: 'IFTTT',
      ownerOnly: true,
      homeManagerAllowed: true,
      title: I18n.ifttt,
      onPress: () => {
        Service.scene.openIftttAutoPage();
      },
    },
    // 设备替换：是否展示完全由原生 isDeviceReplaceVisible 决定
    deviceReplace: {
      exportKey: 'DEVICE_REPLACE',
      isDefault: true,
      Component: (params) => {
        const visible = useDeviceReplaceVisible();
        if (!visible) {
          return null;
        }
        return (
          <ListItem
            key={'deviceReplace'}
            title={I18n.deviceReplace}
            onPress={delegatePress(() => {
              openDeviceReplacePage().catch(() => {});
            }, params, 'deviceReplace')}
            useNewType={true}
            hideArrow={false}
            showSeparator={false}
          />
        );
      },
    },
    firmwareUpgrade: {
      exportKey: 'FIRMWARE_UPGRADE',
      ownerOnly: true,
      homeManagerAllowed: true,
      Component: (params) => {
        if (Device.sc_type === 28) {
          // matter 设备移除固件升级选项 10108
          return null;
        }
        const canUpgrade = useCanUpgrade();
        const [clicked, click] = useClicked('firmwareUpgrade');
        useEffect(() => {
          const params = { 'ota_origin': 2, 'ota_type': 3, 'did': Device.deviceID,
            'device_model': Device.model, 'mac': Device.mac, 'item_type': 'button', 'item_name': 'firmware_updates_link_button' };
          // 固件升级曝光埋点
          if (Platform.OS === 'ios') {
            Service.smarthome.recordEvent("expose", 'plugin_homepage', 'plugin_setting', null, null, params);
          } else {
            Service.smarthome.reportEventRefChannel("expose", params);
          }
        }, []);
        return (
          <ListItem
            key={'firmwareUpgrade'}
            title={I18n.firmwareUpgrade}
            showDot={canUpgrade && !clicked}
            onPress={delegatePress(({ navigation, extraOptions = {} }) => {
              const params = { 'ota_origin': 2, 'ota_type': 3, 'did': Device.deviceID,
                'device_model': Device.model, 'mac': Device.mac, 'item_type': 'button', 'item_name': 'firmware_updates_link_button' };
              // 固件升级点击埋点
              if (Platform.OS === 'ios') {
                Service.smarthome.recordEvent("click", 'plugin_homepage', 'plugin_setting', null, null, params);
              } else {
                Service.smarthome.reportEventRefChannel("click", params);
              }
              const { type, model } = Device;
              const { showUpgrade, upgradePageKey, bleOtaAuthType } = extraOptions || {};
              // showUpgrade 未设置，则当做true，可以简化配置
              // showUpgrade 为false, 则明确使用自定义页面
              // 有navigation, 使用自定义页面，且配置了自定义页面，才能跳过去
              if (navigation && showUpgrade === false && upgradePageKey) {
                navigation.navigate(upgradePageKey, {});
                return;
              }
              // 参数不够，则不处理
              if (showUpgrade === false) {
                return;
              }
              getModelType().then((modelType) => {
                // Mesh
                if (['16'].includes(type)) {
                  Host.ui.openBleMeshDeviceUpgradePage();
                  return;
                }
                // 灯组
                if (['17'].includes(type) && ['light'].includes(modelType)) {
                  Host.ui.openLightGroupUpgradePage();
                  return;
                }
                // 自动升级ab test
                if (AutoOTAABTestHelper.autootaSupported(type, model)) {
                  Host.ui.openDeviceUpgradePage(0);
                  return;
                }
                // 蓝牙
                if (['6', '8', '16'].includes(type) && [0, 1, 4, 5].includes(bleOtaAuthType)) {
                  Host.ui.openBleCommonDeviceUpgradePage({ auth_type: bleOtaAuthType });
                  return;
                }
                // 缺省情况
                Host.ui.openDeviceUpgradePage(1);
              }).catch(() => {});
            }, params, 'firmwareUpgrade', click)}
            useNewType={true}
            hideArrow={false}
            showSeparator={ false }
          />
        );
      },
    },
    help: {
      exportKey: 'HELP',
      isDefault: true,
      title: I18n.helpAndFeedback,
      onPress: () => {
        Host.ui.openHelpPage();
      },
    },
    security: {
      exportKey: 'SECURITY',
      isDefault: true,
      ownerOnly: true,
      title: I18n.security,
      onPress: () => {
        Host.ui.openSecuritySetting();
      },
    },
    addToDesktop: {
      exportKey: 'ADD_TO_DESKTOP',
      isDefault: true,
      title: I18n.addToDesktop,
      onPress: () => {
        Host.ui.openAddToDesktopPage();
      },
    },
    usedOnMiHome: {
      exportKey: 'USED_ON_MI_HOME',
      title: I18n.usedOnMiHome,
      isDefault: true,
      ownerOnly: true,
      homeManagerAllowed: true,
      Component: (params) => {
        const [isOpen, setIsOpen] = useUsedOnMiHome();
        // 云云2.0需求：云设备展示选项
        const isCloudDevice = Device.type === '14';
        return (
          isCloudDevice ? <ListItemWithSwitch
            key={'USED_ON_MI_HOME'}
            title={I18n.usedOnMiHome}
            value={isOpen}
            showSeparator={false}
            onTintColor={params.extraOptions?.themeColor || undefined}
            onValueChange={(value) => {
              // value为目标状态
              setIsOpen(value);
              switchUsedOnMiHome(value).then(() => {
                Host.ui.showToast(I18n.operation_success);
              }).catch((error) => {
                Host.ui.showToast(error);
                // 出现异常时，状态重置
                setIsOpen(!value);
              });
            }}
          /> : null
        );
      },
    },
    freqDevice: {
      exportKey: 'FREQ_DEVICE',
      title: I18n.favoriteDevices,
      isDefault: true,
      ownerOnly: false,
      homeManagerAllowed: true,
      Component: (params) => {
        const [info, setInfo] = useFreqDeviceInfo();
        const isCariotDevice = useCariotDevice();
        const { permitLevel } = useDeviceRoomInfo();
        const isHomeManager = permitLevel === 9;
        const { isOwner } = Device;
        const disabled = !isOwner && !isHomeManager;
        useEffect(() => {
          getModelType().then((modelType) => {
            //  摄像机首页显示开关曝光打点
            let isCamera = ['camera'].indexOf(modelType) !== -1 && ['mxiang.'].indexOf(Device.model) == -1;
            if (isCamera) {
              Service.smarthome.reportEvent('expose', { tip: '6.109.1.1.28404', switch_toggle_string: info ? "1" : "0" });
            }
          }).catch(() => {});
        }, []);
        return (
          isCariotDevice ? null :
            <ListItemWithSwitch
              key={'FREQ_DEVICE'}
              title={I18n.favoriteDevices}
              titleNumberOfLines={3}
              value={!!info}
              showSeparator={ false }
              onTintColor={params.extraOptions?.themeColor || undefined}
              disabled={disabled}
              onValueChange={(vaule) => {
                Device.setCommonUseDeviceSwitch(
                  {
                    switchStatus: vaule ? "1" : "0",
                  }
                ).then(() => {
                  setInfo(vaule);
                }).catch(() => {
                  setInfo(vaule);// 不调用这行代码的话，info值未变，下面的setInfo不会触发render
                  setInfo(!vaule);
                });
                getModelType().then((modelType) => {
                // 摄像机首页显示开关点击打点
                  let isCamera = ['camera'].indexOf(modelType) !== -1 && ['mxiang.'].indexOf(Device.model) == -1;
                  if (isCamera) {
                    Service.smarthome.reportEvent('click', { tip: '6.109.1.1.28405', switch_toggle_string: vaule ? "1" : "0" });
                  }
                }).catch(() => {});
              }}
            />
        );
      },
    },
    freqCamera: {
      exportKey: 'FREQ_CAMERA',
      isDefault: true,
      modelTypes: ['camera'],
      validator: () => {
        return !['mxiang'].includes(Device.model.split('.')[0]);
      },
      Component: (params) => {
        const [info, clear] = useFreqCameraInfo();
        const [clicked, click] = useClicked('freqCamera');
        const { isFreqDevice, canUpgrade } = info || {};
        return (
          <ListItem
            key={'freqCamera'}
            title={I18n.favoriteCamera}
            value={isFreqDevice ? I18n.open : I18n.close}
            showDot={canUpgrade && !clicked}
            onPress={delegatePress(() => {
              clear();
              Host.ui.openCommonDeviceSettingPage(1);
            }, params, 'freqCamera', click)}
            useNewType={true}
            hideArrow={false}
            showSeparator={ false }
          />
        );
      },
    },
    defaultPlugin: {
      exportKey: 'DEFAULT_PLUGIN',
      isDefault: true,
      ownerOnly: true,
      Component: (params) => {
        const [tipVisible, setTipVisible] = useState(false);
        const [specPluginInfo, setDefaultPluginType] = useSpecPluginInfo();
        const { hasSpecPlugin, defaultPluginType } = specPluginInfo || {};
        const choices = [{
          title: I18n.stdPluginTitle,
          subtitle: I18n.stdPluginSubTitle,
        }, {
          title: I18n.thirdPluginTitle,
        }];
        function dismissTip() {
          setTipVisible(false);
        }
        useEffect(() => {
          Service.smarthome.reportEvent('expose', { tip: '6.18.1.1.15487' });
        }, []);
        if (!hasSpecPlugin) {
          return null;
        }
        return (
          <Fragment key={'defaultPlugin'}>
            <ListItem
              title={I18n.defaultPlugin}
              value={choices[defaultPluginType]?.title}
              onPress={delegatePress(() => {
                setTipVisible(true);
              }, params, 'defaultPlugin')}
              useNewType={true}
              hideArrow={false}
              showSeparator={ false }
            />
            {tipVisible ? (
              <ChoiceDialog
                visible={tipVisible}
                title={I18n.selectDefaultHP}
                useNewType={true}
                dialogStyle={{
                  allowFontScaling: true,
                  unlimitedHeightEnable: true,
                  titleStyle: {
                    fontSize: 18,
                  },
                  itemSubtitleNumberOfLines: 0,
                  itemSubtitleStyle: {
                    marginRight: 10,
                  },
                }}
                buttons={[{
                  text: I18n.cancel,
                }, {
                  text: I18n.ok,
                  callback: (res) => {
                    dismissTip();
                    const newPluginType = res?.[0];
                    if (newPluginType === defaultPluginType) {
                      return;
                    }
                    setDefaultPluginType(newPluginType);
                    Service.smarthome.reportEvent('click', { plugin_form: newPluginType, tip: '6.18.1.1.15488' });
                    setTimeout(() => {
                      Host.ui.openPluginPage(Device.deviceID, Entrance.Main, {
                        dismiss_current_plug: true,
                        open_plugin_source: 2,
                      });
                    }, 300);
                  },
                }]}
                options={choices}
                selectedIndexArray={[defaultPluginType]}
                onDismiss={dismissTip}
              />
            ) : null}
          </Fragment>
        );
      },
    },
    deviceCall: {
      exportKey: "DEVICE_CALL",
      isDefault: true,
      ownerOnly: true,
      modelTypes: ["light"],
      validator: () => (["philips.light.flat"].includes(Device.model)),
      Component: (params) => {
        return (
          <ListItem
            key={"deviceCall"}
            title={I18n.deviceCall}
            onPress={() => {
              Host.ui.openDeviceCallSettingPage(Device.deviceID);
            }}
            useNewType={true}
            hideArrow={false}
            showSeparator={ false }
          />
        );
      },
    },
    pairMode: { // 配对模式，只有Matter子设备才会显示这一项
      exportKey: 'PAIR_MODE',
      isDefault: true,
      ownerOnly: true,
      validator: () => {
        let isMatter = Device.deviceID.indexOf('M.') === 0 ? true : false; // 所有Matter子设备的id格式均为 "M." + "device_id"，id不为此格式的则不是。
        return isMatter;
      },
      Component: (params) => {
        return (
          <ListItem
            key={"pairMode"}
            title={I18n.pairMode}
            onPress={ () => Host.ui.openMatterConnectPage(Device.deviceID) }
            useNewType={true}
            hideArrow={false}
            showSeparator={ false }
          />
        );
      },
    },
    // pairMode: { // 配对模式，只有Matter子设备才会显示这一项
    //   exportKey: 'PAIR_MODE',
    //   isDefault: true,
    //   ownerOnly: true,
    //   validator: () => {
    //     let isMatter = Device.deviceID.indexOf('M.') === 0 ? true : false; // 所有Matter子设备的id格式均为 "M." + "device_id"，id不为此格式的则不是。
    //     return isMatter;
    //   },
    //   Component: (params) => {
    //     return (
    //       <ListItem
    //         key={"pairMode"}
    //         title={"配对模式"}
    //         onPress={ () => Host.ui.openMatterConnectPage(Device.deviceID) }
    //         useNewType={true}
    //         hideArrow={false}
    //       />
    //     );
    //   }
    // }
  };
};
const carRoomOptions = [
  'PLUGIN_VERSION',
  'TIMEZONE',
  'USER_EXPERIENCE_PROGRAM',
  'ADD_TO_DESKTOP',
  'NAME',
  'PRODUCT_BAIKE',
  'HELP',
  'MORE',
];
let innerOptions = getInnerOptions();
// if (Device.fromRoomIndex === 1 || Device.fromRoomIndex === 2) {
//   alert('车载设备2');
//   // 如果是车载设备，使用车载设备的配置
//   // 过滤 innerOptions，只保留 exportKey 在 carRoomOptions 中的选项
//   innerOptions = Object.fromEntries(
//     Object.entries(innerOptions).filter(([_, option]) => carRoomOptions.includes(option.exportKey))
//   );
// }
export const initCommonSettingsInnerOptions = () => {
  innerOptions = getInnerOptions();
};
const AllAndDefaultOptions = getAllAndDefaultOptions(innerOptions);
export const options = AllAndDefaultOptions.options;
const defaultOptions = AllAndDefaultOptions.defaultOptions;
const commonOptions = ['deviceCall', 'deviceService', 'share', 'ifttt', 'deviceReplace', 'firmwareUpgrade', 'help', 'security', 'addToDesktop', 'usedOnMiHome', 'freqDevice', 'freqCamera', 'defaultPlugin', 'pairMode'];
const carOptions = ['name', 'productBaike', 'help', 'more', 'pluginVersion', 'legalInfo', 'timezone', 'addToDesktop'];
export default function CommonSettings(params) {
  const { customOptions } = params;
  const isFromCarRoom = Device.fromRoomIndex === 1 || Device.fromRoomIndex === 2;
  return (
    <Section title={I18n.commonSetting}>
      {getItems(innerOptions, isFromCarRoom ? carOptions : commonOptions, ['', '', '', '', '', '', '', '', '', useFreqDeviceInfo() ? I18n.open : I18n.close], params, defaultOptions)}
      {!isFromCarRoom && getItems(innerOptions, customOptions || [], [], params, defaultOptions)}
    </Section>
  );
}
CommonSettings.propTypes = {
  navigation: PropTypes.object,
  options: PropTypes.arrayOf(PropTypes.string),
  customOptions: PropTypes.array,
  showDots: PropTypes.arrayOf(PropTypes.string),
  extraOptions: PropTypes.object,
};