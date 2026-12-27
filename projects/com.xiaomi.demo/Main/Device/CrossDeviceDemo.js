'use strict';

import { Device, CrossDeviceEvent, Service } from 'miot';
import React from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View, ScrollView } from 'react-native';
import PluginAppConfigHelper from 'miot/utils/plugin-app-config-helper';
import Logger from '../Logger';

// 跨设备白名单：AppConfig rn_pluginkit_common_config 的 js.plugin_cross_device_whitelist
const CROSS_DEVICE_WHITELIST_KEY = 'plugin_cross_device_whitelist';

// 默认测试设备：摄像机，prop.2.1 为 camera-control.on（插件里的关机键）
const DEFAULT_DID = '998107404';
const DEFAULT_PROPS = 'prop.2.1';

function fmt(obj) {
  if (obj instanceof Map) {
    return JSON.stringify(Array.from(obj.entries()));
  }
  try {
    return JSON.stringify(obj);
  } catch (e) {
    return String(obj);
  }
}

function parseProp(name) {
  // prop.2.1 -> { siid: 2, piid: 1 }
  const m = /^prop\.(\d+)\.(\d+)$/.exec((name || '').trim());
  return m ? { siid: Number(m[1]), piid: Number(m[2]) } : null;
}

export default class CrossDeviceDemo extends React.Component {

  constructor(props) {
    super(props);
    this.state = {
      did: DEFAULT_DID,
      props: DEFAULT_PROPS,
      extraProps: 'prop.2.2',
      deviceInfo: null,
      subIds: [],
      pushCount: 0,
      log: '',
    };
    this.crossDevice = null;
    this.subs = [];
    this.listener = null;
    Logger.trace(this);
  }

  componentDidMount() {
    this._readWhitelist();
  }

  componentWillUnmount() {
    // 订阅与退订严格配对，页面离开时全部释放
    this.subs.forEach((s) => s.remove());
    this.subs = [];
    this.listener && this.listener.remove();
    this.listener = null;
  }

  _log(msg) {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const time = `${ pad(now.getHours()) }:${ pad(now.getMinutes()) }:${ pad(now.getSeconds()) }`;
    console.log('[CrossDeviceDemo]', msg);
    this.setState((prev) => ({ log: `[${ time }] ${ msg }\n${ prev.log }` }));
  }

  _names(text) {
    return text.split(',').map((s) => s.trim()).filter((s) => s.length > 0);
  }

  _syncSubIds() {
    this.setState({ subIds: this.subs.map((s) => s.subscribeId) });
  }

  // ---------- 白名单 ----------

  _isInWhitelist() {
    const list = PluginAppConfigHelper.pluginAppConfigValueForKey(CROSS_DEVICE_WHITELIST_KEY, null);
    return { list, hit: Array.isArray(list) && list.includes(Device.model) };
  }

  _readWhitelist = () => {
    const { list, hit } = this._isInWhitelist();
    if (list === null) {
      this._log(`⚠ 白名单 ${ CROSS_DEVICE_WHITELIST_KEY } 未读到（null）：App 未拉到该 key，检查 Preview AppConfig 开关并杀进程重启。getCrossDevice 预期返回 -2`);
      return;
    }
    this._log(`${ hit ? '✅' : '⚠' } 白名单 ${ CROSS_DEVICE_WHITELIST_KEY }=${ fmt(list) }，当前 model=${ Device.model } `
      + `${ hit ? '命中，getCrossDevice 预期放行' : '未命中，getCrossDevice 预期返回 -2' }`);
  };

  // ---------- 设备信息 ----------

  _getDevice = async() => {
    const did = this.state.did.trim();
    try {
      const d = await Device.getCrossDevice(did);
      this.crossDevice = d;
      const info = {
        deviceID: d.deviceID, model: d.model, name: d.name, isOnline: d.isOnline,
        permitLevel: d.permitLevel, isOwner: d.isOwner, isShared: d.isShared,
        mac: d.mac, lastVersion: d.lastVersion, sn: '未获取（点「获取 SN」）', extra: d.extra,
      };
      this.setState({ deviceInfo: info });
      this._log(`✅ getCrossDevice 成功 ${ fmt(info) }`);
    } catch (e) {
      this._log(`❌ getCrossDevice 失败 ${ fmt(e) }`);
    }
  };

  _checkCache = async() => {
    const did = this.state.did.trim();
    try {
      const a = await Device.getCrossDevice(did);
      const b = await Device.getCrossDevice(did);
      const sameWifi = a.getDeviceWifi() === b.getDeviceWifi();
      this._log(`${ a === b && sameWifi ? '✅' : '❌' } 缓存校验：同一对象=${ a === b }，同一 wifi 对象=${ sameWifi }`);
    } catch (e) {
      this._log(`❌ 缓存校验失败 ${ fmt(e) }`);
    }
  };

  // ---------- 订阅 ----------

  _ensureListener() {
    if (this.listener) {
      return;
    }
    this.listener = CrossDeviceEvent.deviceReceivedMessages.addListener((device, messages, originData) => {
      this.setState((prev) => ({ pushCount: prev.pushCount + 1 }));
      this._log(`📩 推送 did=${ device.deviceID } messages=${ fmt(messages) } origin=${ fmt(originData) }`);
    });
    this._log('已挂 CrossDeviceEvent.deviceReceivedMessages 监听');
  }

  _subscribe = async(text) => {
    if (!this.crossDevice) {
      this._log('⚠️ 请先「获取设备」');
      return;
    }
    const names = this._names(text);
    // 先挂监听再订阅，避免漏掉首条推送
    this._ensureListener();
    try {
      const sub = await this.crossDevice.getDeviceWifi().subscribeMessages(...names);
      this.subs.push(sub);
      this._syncSubIds();
      this._log(`✅ 订阅成功 ${ fmt(names) } subscribeId=${ sub.subscribeId }`);
    } catch (e) {
      this._log(`❌ 订阅失败 ${ fmt(names) } ${ fmt(e) }`);
    }
  };

  _removeLast = () => {
    const sub = this.subs.pop();
    if (!sub) {
      this._log('⚠️ 没有可取消的订阅');
      return;
    }
    sub.remove();
    // 重复 remove 应无副作用
    sub.remove();
    this._syncSubIds();
    this._log(`已取消订阅 subscribeId=${ sub.subscribeId }（重复 remove 一次，应无副作用）`);
  };

  _removeAll = () => {
    const count = this.subs.length;
    this.subs.forEach((s) => s.remove());
    this.subs = [];
    this.listener && this.listener.remove();
    this.listener = null;
    this._syncSubIds();
    this._log(`已取消全部订阅（${ count } 个）并移除监听`);
  };

  // ---------- 读写属性（控制走 Service.spec，did 填目标设备） ----------

  _firstProp() {
    const p = parseProp(this._names(this.state.props)[0]);
    if (!p) {
      this._log('⚠️ 第一个订阅属性不是 prop.siid.piid 格式');
    }
    return p;
  }

  _readProp = async() => {
    const p = this._firstProp();
    if (!p) return;
    const did = this.state.did.trim();
    try {
      const res = await Service.spec.getPropertiesValue([{ did, ...p }]);
      this._log(`✅ 读取 prop.${ p.siid }.${ p.piid } ${ fmt(res) }`);
    } catch (e) {
      this._log(`❌ 读取失败 ${ fmt(e) }`);
    }
  };

  _writeProp = async(value) => {
    const p = this._firstProp();
    if (!p) return;
    const did = this.state.did.trim();
    try {
      const res = await Service.spec.setPropertiesValue([{ did, ...p, value }]);
      this._log(`✅ 设置 prop.${ p.siid }.${ p.piid }=${ value } ${ fmt(res) }`);
    } catch (e) {
      this._log(`❌ 设置失败（可能服务端未放开跨 did 控制）${ fmt(e) }`);
    }
  };

  // ---------- SN ----------
  _ensureDevice = async() => {
    if (this.crossDevice && this.crossDevice.deviceID === this.state.did.trim()) {
      return this.crossDevice;
    }
    await this._getDevice();
    return this.crossDevice && this.crossDevice.deviceID === this.state.did.trim() ? this.crossDevice : null;
  };
  _getSN = async() => {
    const d = await this._ensureDevice();
    if (!d) return;
    const start = Date.now();
    try {
      const sn = await d.getSN();
      const cost = Date.now() - start;
      this.setState((prev) => ({ deviceInfo: prev.deviceInfo ? { ...prev.deviceInfo, sn } : prev.deviceInfo }));
      this._log(`${ sn ? '✅' : '⚠' } getSN 成功 sn=${ fmt(sn) } 耗时=${ cost }ms${ sn ? '' : '（为空，可点「诊断 spec」看原因）' }`);
    } catch (e) {
      const shapeOk = e && typeof e.code === 'number' && typeof e.message === 'string';
      this._log(`❌ getSN 失败 ${ fmt(e) }（错误格式 {code, message}：${ shapeOk ? '是' : '否' }）`);
    }
  };
  _checkSNCache = async() => {
    const d = await this._ensureDevice();
    if (!d) return;
    try {
      const a = await d.getSN();
      const start = Date.now();
      const b = await d.getSN();
      const cost = Date.now() - start;
      if (!a) {
        this._log(`⚠ SN 缓存校验：SN 为空，空值不缓存，第二次耗时=${ cost }ms`);
        return;
      }
      this._log(`${ a === b ? '✅' : '❌' } SN 缓存校验：两次一致=${ a === b }，第二次耗时=${ cost }ms（缓存命中应接近 0）`);
    } catch (e) {
      this._log(`❌ SN 缓存校验失败 ${ fmt(e) }`);
    }
  };
  _diagnoseSpec = async() => {
    const did = this.state.did.trim();
    try {
      const instance = await Service.spec.getInstanceWithCache(did);
      const version = parseFloat((instance && instance['protocol-version']) || 2);
      const isV3 = version >= 3;
      const keyIndex = isV3 ? 4 : 3;
      const key = (type) => (typeof type === 'string' ? type.split(':')[keyIndex] : '');
      const services = isV3
        ? (instance.modules || []).reduce((ret, m) => ret.concat((m.services || []).map((s) => ({ ...s, miid: m.iid }))), [])
        : (instance.services || []);
      const infoServices = services.filter((s) => key(s.type) === 'device-information');
      const detail = infoServices.map((s) => ({
        miid: s.miid, siid: s.iid,
        props: (s.properties || []).map((p) => `${ p.iid }:${ key(p.type) }`),
      }));
      const hasSN = infoServices.some((s) => (s.properties || []).some((p) => key(p.type) === 'serial-no'));
      this._log(`${ hasSN ? '✅' : '⚠' } 诊断 spec：protocol-version=${ version } urn=${ instance && instance.type } `
        + `device-information=${ fmt(detail) } 含 serial-no=${ hasSN }`);
      if (this.crossDevice && this.crossDevice.model) {
        this._log(`  ↳ 对照目标 model=${ this.crossDevice.model }，若 urn 明显是当前设备（${ Device.model }）的，说明拿错了 spec`);
      }
    } catch (e) {
      this._log(`❌ 诊断 spec 失败（getSpecString 失败）${ fmt(e) }`);
    }
  };
  _getCurrentSN = async() => {
    const did = String(Device.deviceID);
    try {
      const res = await Service.spec.getSpecByKey(did, { skey: 'device-information', pkey: 'serial-no' });
      const target = res && res.length ? res[res.length - 1] : null;
      if (!target || !target.siid || !target.piid) {
        this._log(`⚠ 当前设备 SN：spec 未找到 serial-no（v3 设备设置页同样不显示）res=${ fmt(res) }`);
        return;
      }
      const vs = await Service.spec.getPropertiesValue([{ did, siid: target.siid, piid: target.piid }]);
      const v = vs && vs[0];
      this._log(`${ v && v.code === 0 ? '✅' : '❌' } 当前设备 SN（设置页原写法）siid=${ target.siid } piid=${ target.piid } ${ fmt(v) }`);
    } catch (e) {
      this._log(`❌ 当前设备 SN 读取失败 ${ fmt(e) }`);
    }
  };
  // ---------- 异常用例 ----------

  _expectError = async(title, fn, expectCode) => {
    try {
      const r = await fn();
      this._log(`❌ [${ title }] 预期失败 code=${ expectCode }，实际成功 ${ fmt(r && r.deviceID ? r.deviceID : r) }`);
    } catch (e) {
      const ok = e && e.code === expectCode;
      this._log(`${ ok ? '✅' : '❌' } [${ title }] 预期 code=${ expectCode }，实际 ${ fmt(e) }`);
    }
  };

  _runErrorCases = async() => {
    if (this._isInWhitelist().hit) {
      this._log(`⚠ 当前 model=${ Device.model } 命中白名单，跳过「model 不在白名单」用例`);
    } else {
      await this._expectError('model 不在白名单', () => Device.getCrossDevice(this.state.did.trim()), -2);
      // SDK 先校验白名单，未命中时下面的用例都会返回 -2，不再执行
      this._log('⚠ 未命中白名单，跳过其余用例（均会先返回 -2）');
      return;
    }
    await this._expectError('did 为空', () => Device.getCrossDevice(''), -1);
    await this._expectError('did 为当前设备', () => Device.getCrossDevice(String(Device.deviceID)), -1);
    await this._expectError('did 不存在', () => Device.getCrossDevice('0000000001'), -3);
    if (this.crossDevice) {
      await this._expectError('订阅 names 为空', () => this.crossDevice.getDeviceWifi().subscribeMessages(), -1);
    } else {
      this._log('⚠️ 未获取设备，跳过「订阅 names 为空」用例');
    }
  };

  // ---------- UI ----------

  _button(title, onPress, color = '#32BAC0') {
    return (
      <TouchableOpacity style={[styles.button, { backgroundColor: color }]} onPress={onPress}>
        <Text style={styles.buttonText}>{title}</Text>
      </TouchableOpacity>
    );
  }

  render() {
    const { did, props, extraProps, deviceInfo, subIds, pushCount, log } = this.state;
    return (
      <View style={styles.container}>
        <ScrollView style={styles.scroll} keyboardShouldPersistTaps="handled">
          <Text style={styles.tip}>当前插件设备 did：{String(Device.deviceID)}（目标 did 不能与之相同）</Text>

          <Text style={styles.section}>0. 白名单（{CROSS_DEVICE_WHITELIST_KEY}）</Text>
          <Text style={styles.info}>当前插件 model：{Device.model}</Text>
          <View style={styles.row}>
            {this._button('读取白名单', this._readWhitelist)}
          </View>

          <Text style={styles.label}>目标 did</Text>
          <TextInput style={styles.input} value={did} onChangeText={(t) => this.setState({ did: t })} autoCapitalize="none" />

          <Text style={styles.section}>1. 设备信息</Text>
          <View style={styles.row}>
            {this._button('获取设备', this._getDevice)}
            {this._button('缓存校验', this._checkCache)}
          </View>
          {deviceInfo ? <Text style={styles.info}>{JSON.stringify(deviceInfo, null, 2)}</Text> : null}

          <Text style={styles.section}>2. 订阅（逗号分隔）</Text>
          <Text style={styles.label}>主订阅属性（prop.2.1 = 摄像机开关机）</Text>
          <TextInput style={styles.input} value={props} onChangeText={(t) => this.setState({ props: t })} autoCapitalize="none" />
          <Text style={styles.label}>追加订阅属性（测多个订阅并存，prop.2.2 = 画面翻转）</Text>
          <TextInput style={styles.input} value={extraProps} onChangeText={(t) => this.setState({ extraProps: t })} autoCapitalize="none" />
          <View style={styles.row}>
            {this._button('订阅主属性', () => this._subscribe(props))}
            {this._button('追加订阅', () => this._subscribe(extraProps))}
          </View>
          <View style={styles.row}>
            {this._button('取消最后一个', this._removeLast, '#F0A020')}
            {this._button('取消全部', this._removeAll, '#E04040')}
          </View>
          <Text style={styles.info}>有效订阅：{subIds.length ? subIds.join(', ') : '无'}；已收推送：{pushCount} 条</Text>

          <Text style={styles.section}>3. 读写主属性第一个（触发推送）</Text>
          <View style={styles.row}>
            {this._button('读取', this._readProp)}
            {this._button('开机 true', () => this._writeProp(true))}
            {this._button('关机 false', () => this._writeProp(false))}
          </View>

          <Text style={styles.section}>4. SN（spec: device-information / serial-no）</Text>
          <View style={styles.row}>
            {this._button('获取 SN', this._getSN)}
            {this._button('SN 缓存校验', this._checkSNCache)}
            {this._button('诊断 spec', this._diagnoseSpec, '#7A5CC0')}
            {this._button('当前设备 SN（对照）', this._getCurrentSN, '#999999')}
          </View>
          <Text style={styles.section}>5. 异常用例</Text>
          <View style={styles.row}>
            {this._button('运行异常用例', this._runErrorCases, '#7A5CC0')}
            {this._button('清空日志', () => this.setState({ log: '', pushCount: 0 }), '#999999')}
          </View>

          <Text style={styles.section}>日志（新的在上）</Text>
          <Text style={styles.log} selectable>{log || '暂无'}</Text>
        </ScrollView>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  scroll: { flex: 1, padding: 16 },
  tip: { fontSize: 12, color: '#E04040', marginBottom: 8 },
  section: { fontSize: 16, fontWeight: 'bold', color: '#333', marginTop: 16, marginBottom: 8 },
  label: { fontSize: 13, color: '#666', marginTop: 6, marginBottom: 4 },
  input: { height: 40, borderWidth: 1, borderColor: '#ddd', borderRadius: 6, paddingHorizontal: 10, backgroundColor: '#fff', color: '#333' },
  row: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 4 },
  button: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 6, marginRight: 8, marginTop: 6 },
  buttonText: { color: '#fff', fontSize: 14 },
  info: { fontSize: 12, color: '#333', backgroundColor: '#fff', padding: 8, borderRadius: 6, marginTop: 8 },
  log: { fontSize: 12, color: '#333', backgroundColor: '#fff', padding: 8, borderRadius: 6, marginBottom: 40, minHeight: 120 },
});
