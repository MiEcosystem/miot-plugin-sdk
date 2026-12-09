'use strict';

import React, { useContext, useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import {
  ActionCustomDialog,
  BlockButton,
  ConfigContext,
  ContainerWithGap,
  Input,
  colorToken,
  hyperOSDialog,
  hyperOSDrawer,
  showToast,
  useDialogController,
} from 'miot/ui/hyperOSUI';
import { dynamicStyleSheet } from 'miot/ui';

const formatResultValue = (value) => {
  if (value instanceof Date) {
    return `${ value.getFullYear() }-${ String(value.getMonth() + 1).padStart(2, '0') }-${ String(value.getDate()).padStart(2, '0') }`;
  }
  return Array.isArray(value) ? value.join(' / ') : String(value);
};

const logConfigContext = (source, context) => {
  console.log(`[FunctionalDialogConfigDemo] ${ source } ConfigContext`, {
    screenType: context.media?.screenType,
    language: context.language,
    colorScheme: context.colorScheme,
    environment: context.environment,
  });
};

const GenericDialog = ({ visible, onDismiss, title, cancelable, canDismiss, colorDepth, hasShade, buttons }) => {
  const dialog = useDialogController();
  const context = useContext(ConfigContext);

  useEffect(() => {
    if (visible) logConfigContext('GenericDialog', context);
  }, [context, visible]);

  return (
    <ActionCustomDialog
      visible={visible}
      onDismiss={onDismiss}
      title={title}
      cancelable={cancelable}
      canDismiss={canDismiss}
      colorDepth={colorDepth}
      hasShade={hasShade}
      buttons={buttons}
    >
      <Text style={styles.resultText}>这个弹窗复用了当前配置，并通过统一 controller 返回结果。</Text>
      <Text style={styles.contextText}>弹窗 context：{context.media?.screenType || 'unknown'}</Text>
      <BlockButton title="返回配置结果" type="normal" onPress={() => dialog.resolve('saved')} />
    </ActionCustomDialog>
  );
};

const FunctionalDialogConfigDemo = () => {
  const context = useContext(ConfigContext);
  const { media } = context;

  useEffect(() => {
    logConfigContext('Page', context);
  }, [context]);
  const [title, setTitle] = useState('配置调试弹窗');
  const [contentText, setContentText] = useState('可配置正文、复选框、取消行为、遮罩和按钮。');
  const [checkboxText, setCheckboxText] = useState('记住我的选择');
  const [checkboxChecked, setCheckboxChecked] = useState(false);
  const [messageLabel, setMessageLabel] = useState('记住我的选择');
  const [messageCheckboxChecked, setMessageCheckboxChecked] = useState(false);
  const [cancelable, setCancelable] = useState(true);
  const [canDismiss, setCanDismiss] = useState(true);
  const [hasShade, setHasShade] = useState(true);
  const [colorDepth, setColorDepth] = useState('low');
  const [buttonMode, setButtonMode] = useState('confirm');
  const [longContent, setLongContent] = useState(false);
  const [showCheckbox, setShowCheckbox] = useState(true);
  const [messageHasCheckbox, setMessageHasCheckbox] = useState(true);
  const [inputAutoFocus, setInputAutoFocus] = useState(true);
  const [inputPreset, setInputPreset] = useState('初始值');
  const [inputPlaceholder, setInputPlaceholder] = useState('请输入内容');
  const [inputMaxLength, setInputMaxLength] = useState('20');
  const [inputType, setInputType] = useState('normal');
  const [inputShowClear, setInputShowClear] = useState(true);
  const [inputKeyboardType, setInputKeyboardType] = useState('default');
  const [inputColorDepth, setInputColorDepth] = useState('low');
  const [inputColorType, setInputColorType] = useState('green');
  const [inputPrefix, setInputPrefix] = useState(false);
  const [inputFeedback, setInputFeedback] = useState(false);
  const [pickerColumnCount, setPickerColumnCount] = useState(1);
  const [pickerColorType, setPickerColorType] = useState('green');
  const [pickerShowUnit, setPickerShowUnit] = useState(false);
  const [dateSelectionMode, setDateSelectionMode] = useState('single');
  const [dateDefaultPreset, setDateDefaultPreset] = useState('fixed');
  const [showLunarToggle, setShowLunarToggle] = useState(true);
  const [showExactTime, setShowExactTime] = useState(false);
  const [dateColorType, setDateColorType] = useState('green');
  const [dateRangeLimit, setDateRangeLimit] = useState(false);
  const [dateBadges, setDateBadges] = useState(false);
  const [disableWeekend, setDisableWeekend] = useState(false);
  const [drawerType, setDrawerType] = useState('elastic');
  const [heightLevel, setHeightLevel] = useState('medium');
  const [drawerLeftIconType, setDrawerLeftIconType] = useState('cancel');
  const [drawerRightIconType, setDrawerRightIconType] = useState('none');
  const [lastResult, setLastResult] = useState('尚未调用');

  const getDialogButtons = () => {
    if (buttonMode === 'single') {
      return [{ title: '知道了', type: 'primary' }];
    }
    if (buttonMode === 'warning') {
      return [{ title: '取消' }, { title: '删除', type: 'warning' }];
    }
    return [{ title: '取消' }, { title: '确认', type: 'primary' }];
  };

  const updateResult = (result, source) => {
    const buttonIndex = result.buttonIndex === undefined ? '-' : String(result.buttonIndex);
    const value = result.value ? `, value=${ formatResultValue(result.value) }` : '';
    const resultText = `${ source }: ${ result.action }, buttonIndex=${ buttonIndex }${ value }`;
    setLastResult(resultText);
    showToast(resultText);
  };

  const runCommon = async() => {
    const result = await hyperOSDialog.showCommon({
      title,
      contentText,
      showCheckbox,
      checkboxData: { checked: checkboxChecked, text: checkboxText },
      cancelable,
      canDismiss,
      colorDepth,
      hasShade,
      buttons: getDialogButtons(),
      checkboxChecked: messageCheckboxChecked,
      onCheckboxChange: setMessageCheckboxChecked,
    });
    updateResult(result, 'CommonDialog');
  };

  const runActionCustom = () => {
    let dialogPromise;
    dialogPromise = hyperOSDialog.showActionCustom({
      title,
      cancelable,
      canDismiss,
      colorDepth,
      hasShade,
      buttons: getDialogButtons(),
      children: (
        <View style={styles.customContent}>
          <Text style={styles.resultText}>ActionCustomDialog 支持在内容区域组合任意 React 节点。</Text>
          <BlockButton title="内容区域关闭" type="normal" onPress={() => hyperOSDialog.hide(dialogPromise.id)} />
        </View>
      ),
    });
    dialogPromise.then((result) => updateResult(result, 'ActionCustomDialog'));
  };

  const runCustom = () => {
    let dialogPromise;
    dialogPromise = hyperOSDialog.showCustom({
      title,
      cancelable,
      canDismiss,
      colorDepth,
      hasShade,
      children: (
        <View style={styles.customContent}>
          <Text style={styles.resultText}>CustomDialog 没有内置按钮，可在内容区域自行提供操作。</Text>
          <BlockButton title="关闭自定义弹窗" type="normal" onPress={() => hyperOSDialog.hide(dialogPromise.id)} />
        </View>
      ),
    });
    dialogPromise.then((result) => updateResult(result, 'CustomDialog'));
  };

  const runMessage = async() => {
    const result = await hyperOSDialog.showMessage({
      title,
      contentText,
      label: messageHasCheckbox ? messageLabel : undefined,
      cancelable,
      canDismiss,
      colorDepth,
      hasShade,
      buttons: getDialogButtons(),
    });
    updateResult(result, 'MessageDialog');
  };

  const runInput = async() => {
    const result = await hyperOSDialog.showInput({
      title,
      cancelable,
      canDismiss,
      colorDepth,
      hasShade,
      buttons: getDialogButtons(),
      inputProps: {
        value: inputPreset,
        placeholder: inputPlaceholder,
        autoFocus: inputAutoFocus,
        type: inputType,
        showClear: inputShowClear,
        maxLength: inputMaxLength ? Number(inputMaxLength) : undefined,
        keyboardType: inputKeyboardType,
        colorDepth: inputColorDepth,
        colorType: inputColorType,
        prefix: inputPrefix ? <Text style={styles.inputPrefix}>+86</Text> : undefined,
        feedbackText: inputFeedback ? '名称不能为空' : undefined,
        feedbackType: inputFeedback ? 'warning' : 'normal',
        feedbackIconType: inputFeedback ? 'alert' : 'none',
      },
    });
    updateResult(result, 'InputDialog');
  };

  const runPicker = async() => {
    const result = await hyperOSDialog.showPicker({
      title,
      cancelable,
      canDismiss,
      colorDepth,
      hasShade,
      buttons: getDialogButtons(),
      colorType: pickerColorType,
      columns:
        pickerColumnCount === 2
          ? [
            { title: '模式', options: ['自动', '静音', '强力'], defaultValue: '自动', unit: pickerShowUnit ? '模式' : undefined },
            { title: '时长', options: ['15 分钟', '30 分钟', '60 分钟'], defaultValue: '30 分钟', unit: pickerShowUnit ? '分钟' : undefined },
          ]
          : [{ title: '选项', options: ['A', 'B', 'C'], defaultValue: 'B', unit: pickerShowUnit ? '项' : undefined }],
    });
    updateResult(result, 'PickerDialog');
  };

  const runDatePicker = async() => {
    const now = new Date();
    const dateMin = dateRangeLimit
      ? dateDefaultPreset === 'today'
        ? new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        : new Date(2025, 1, 1)
      : undefined;
    const dateMax = dateRangeLimit
      ? dateDefaultPreset === 'today'
        ? new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)
        : new Date(2025, 1, 28)
      : undefined;
    const result = await hyperOSDialog.showDatePicker({
      title,
      selectionMode: dateSelectionMode,
      defaultValue:
        dateSelectionMode === 'range'
          ? dateDefaultPreset === 'today'
            ? [new Date(), new Date(Date.now() + 6 * 24 * 60 * 60 * 1000)]
            : [new Date(2025, 1, 12), new Date(2025, 1, 18)]
          : dateDefaultPreset === 'today'
            ? new Date()
            : new Date(2025, 1, 12),
      showLunarToggle,
      showExactTime: dateSelectionMode === 'single' && showExactTime,
      colorType: dateColorType,
      minRangeDays: dateSelectionMode === 'range' && dateRangeLimit ? 2 : undefined,
      maxRangeDays: dateSelectionMode === 'range' && dateRangeLimit ? 7 : undefined,
      minDate: dateMin,
      maxDate: dateMax,
      badgeDates: dateBadges ? [new Date(2025, 1, 12), new Date(2025, 1, 18), new Date(2025, 1, 26)] : undefined,
      disabledDate: disableWeekend ? (date) => date.getDay() === 0 || date.getDay() === 6 : undefined,
    });
    updateResult(result, 'DatePickerDialog');
  };

  const runGeneric = async() => {
    const result = await hyperOSDialog.show(GenericDialog, {
      title,
      cancelable,
      canDismiss,
      colorDepth,
      hasShade,
      buttons: getDialogButtons(),
    });
    updateResult(result, 'GenericDialog');
  };

  const runDrawer = () => {
    let drawerPromise;
    drawerPromise = hyperOSDrawer.show({
      title,
      type: drawerType,
      colorDepth,
      heightLevel,
      leftIconType: drawerLeftIconType,
      rightIconType: drawerRightIconType === 'none' ? undefined : drawerRightIconType,
      onLeftPress: () => {
        const resultText = 'Drawer: left icon pressed';
        setLastResult(resultText);
        showToast(resultText);
        hyperOSDrawer.hide(drawerPromise.id);
      },
      onRightPress: () => {
        const resultText = 'Drawer: right icon pressed';
        setLastResult(resultText);
        showToast(resultText);
      },
      children: (
        <View style={styles.drawerContent}>
          <Text style={styles.drawerDescription}>
            当前配置：type={drawerType}，colorDepth={colorDepth}，heightLevel={heightLevel}
          </Text>
          <BlockButton title="通过实例 id 关闭" type="normal" onPress={() => hyperOSDrawer.hide(drawerPromise.id)} />
        </View>
      ),
    });
    drawerPromise.then((result) => updateResult(result, 'Drawer'));
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.contextText}>当前页面 context：{media?.screenType === 'tablet' ? 'Pad / tablet' : media?.screenType || 'phone'}</Text>
      <Text style={styles.sectionTitle}>弹窗通用参数</Text>
      <ContainerWithGap gap={8} viewStyle={styles.controlRow}>
        <Input value={title} onChangeText={setTitle} placeholder="弹窗标题" colorDepth="low" />
        <BlockButton title={`标题：${ title }`} type="normal" onPress={() => setTitle(title === '配置调试弹窗' ? '新的标题' : '配置调试弹窗')} />
        <BlockButton title={`cancelable：${ cancelable ? 'true' : 'false' }`} type="normal" onPress={() => setCancelable(!cancelable)} />
        <BlockButton title={`canDismiss：${ canDismiss ? 'true' : 'false' }`} type="normal" onPress={() => setCanDismiss(!canDismiss)} />
        <BlockButton title={`hasShade：${ hasShade ? 'true' : 'false' }`} type="normal" onPress={() => setHasShade(!hasShade)} />
        <BlockButton title={`colorDepth：${ colorDepth }`} type="normal" onPress={() => setColorDepth(colorDepth === 'low' ? 'base' : 'low')} />
        <BlockButton
          title={`按钮：${ buttonMode === 'single' ? '单按钮' : buttonMode === 'warning' ? '警告操作' : '双按钮' }`}
          type="normal"
          onPress={() => setButtonMode(buttonMode === 'confirm' ? 'single' : buttonMode === 'single' ? 'warning' : 'confirm')}
        />
        <BlockButton
          title={`正文预设：${ longContent ? '长文本' : '短文本' }`}
          type="normal"
          onPress={() => {
            setLongContent(!longContent);
            setContentText(
              longContent
                ? '可配置正文、复选框、取消行为、遮罩和按钮。'
                : '这是一段较长的正文，用于验证函数式弹窗在多行内容、复选框和按钮组合下的布局效果。业务可以把真实的提示内容直接传入 contentText。',
            );
          }}
        />
        <BlockButton title="调用 ActionCustomDialog" type="primary" onPress={runActionCustom} />
        <BlockButton title="调用 CustomDialog" type="primary" onPress={runCustom} />
        <BlockButton title="调用通用 Dialog" type="primary" onPress={runGeneric} />
      </ContainerWithGap>

      <Text style={styles.sectionTitle}>CommonDialog 参数</Text>
      <ContainerWithGap gap={8} viewStyle={styles.controlRow}>
        <Input value={contentText} onChangeText={setContentText} placeholder="弹窗正文" colorDepth="low" />
        <Input value={checkboxText} onChangeText={setCheckboxText} placeholder="复选框文案" colorDepth="low" />
        <BlockButton title={`复选框：${ showCheckbox ? '显示' : '隐藏' }`} type="normal" onPress={() => setShowCheckbox(!showCheckbox)} />
        <BlockButton title={`默认选中：${ checkboxChecked ? '是' : '否' }`} type="normal" onPress={() => setCheckboxChecked(!checkboxChecked)} />
        <BlockButton title="调用 CommonDialog" type="primary" onPress={runCommon} />
      </ContainerWithGap>

      <Text style={styles.sectionTitle}>MessageDialog 参数</Text>
      <ContainerWithGap gap={8} viewStyle={styles.controlRow}>
        <Input value={messageLabel} onChangeText={setMessageLabel} placeholder="复选框标签文案" colorDepth="low" />
        <BlockButton title={`复选框标签：${ messageHasCheckbox ? '显示' : '隐藏' }`} type="normal" onPress={() => setMessageHasCheckbox(!messageHasCheckbox)} />
        <BlockButton title={`默认选中：${ messageCheckboxChecked ? '是' : '否' }`} type="normal" onPress={() => setMessageCheckboxChecked(!messageCheckboxChecked)} />
        <BlockButton title="调用 MessageDialog" type="primary" onPress={runMessage} />
      </ContainerWithGap>

      <Text style={styles.sectionTitle}>InputDialog 参数</Text>
      <ContainerWithGap gap={8} viewStyle={styles.controlRow}>
        <Input value={inputPreset} onChangeText={setInputPreset} placeholder="value" colorDepth="low" />
        <Input value={inputPlaceholder} onChangeText={setInputPlaceholder} placeholder="placeholder" colorDepth="low" />
        <Input
          value={inputMaxLength}
          onChangeText={(value) => setInputMaxLength(value.replace(/[^0-9]/g, ''))}
          placeholder="maxLength，可留空"
          keyboardType="numeric"
          colorDepth="low"
        />
        <BlockButton title={`自动聚焦：${ inputAutoFocus ? '是' : '否' }`} type="normal" onPress={() => setInputAutoFocus(!inputAutoFocus)} />
        <BlockButton title={`输入类型：${ inputType === 'normal' ? '普通' : '密码' }`} type="normal" onPress={() => setInputType(inputType === 'normal' ? 'password' : 'normal')} />
        <BlockButton title={`清除按钮：${ inputShowClear ? '显示' : '隐藏' }`} type="normal" onPress={() => setInputShowClear(!inputShowClear)} />
        <BlockButton title={`键盘类型：${ inputKeyboardType === 'default' ? '普通' : '数字' }`} type="normal" onPress={() => setInputKeyboardType(inputKeyboardType === 'default' ? 'numeric' : 'default')} />
        <BlockButton title={`输入底色：${ inputColorDepth }`} type="normal" onPress={() => setInputColorDepth(inputColorDepth === 'low' ? 'base' : 'low')} />
        <BlockButton title={`输入色系：${ inputColorType }`} type="normal" onPress={() => setInputColorType(inputColorType === 'green' ? 'blue' : 'green')} />
        <BlockButton title={`输入前缀：${ inputPrefix ? '+86' : '无' }`} type="normal" onPress={() => setInputPrefix(!inputPrefix)} />
        <BlockButton title={`反馈提示：${ inputFeedback ? '显示' : '隐藏' }`} type="normal" onPress={() => setInputFeedback(!inputFeedback)} />
        <BlockButton title="调用 InputDialog" type="primary" onPress={runInput} />
      </ContainerWithGap>

      <Text style={styles.sectionTitle}>PickerDialog 参数</Text>
      <ContainerWithGap gap={8} viewStyle={styles.controlRow}>
        <BlockButton title={`列数：${ pickerColumnCount }`} type="normal" onPress={() => setPickerColumnCount(pickerColumnCount === 1 ? 2 : 1)} />
        <BlockButton title={`色系：${ pickerColorType }`} type="normal" onPress={() => setPickerColorType(pickerColorType === 'green' ? 'blue' : 'green')} />
        <BlockButton title={`单位：${ pickerShowUnit ? '显示' : '隐藏' }`} type="normal" onPress={() => setPickerShowUnit(!pickerShowUnit)} />
        <BlockButton title="调用 PickerDialog" type="primary" onPress={runPicker} />
      </ContainerWithGap>

      <Text style={styles.sectionTitle}>DatePickerDialog 参数</Text>
      <ContainerWithGap gap={8} viewStyle={styles.controlRow}>
        <BlockButton title={`选择模式：${ dateSelectionMode === 'single' ? '单日期' : '日期范围' }`} type="normal" onPress={() => setDateSelectionMode(dateSelectionMode === 'single' ? 'range' : 'single')} />
        <BlockButton title={`默认日期：${ dateDefaultPreset === 'fixed' ? '2025-02-12' : '当前时间' }`} type="normal" onPress={() => setDateDefaultPreset(dateDefaultPreset === 'fixed' ? 'today' : 'fixed')} />
        <BlockButton title={`农历切换：${ showLunarToggle ? '显示' : '隐藏' }`} type="normal" onPress={() => setShowLunarToggle(!showLunarToggle)} />
        <BlockButton title={`时分选择：${ showExactTime ? '显示' : '隐藏' }`} type="normal" onPress={() => setShowExactTime(!showExactTime)} />
        <BlockButton title={`色系：${ dateColorType }`} type="normal" onPress={() => setDateColorType(dateColorType === 'green' ? 'blue' : 'green')} />
        <BlockButton title={`日期范围限制：${ dateRangeLimit ? '2025-02-01 至 02-28' : '不限' }`} type="normal" onPress={() => setDateRangeLimit(!dateRangeLimit)} />
        <BlockButton title={`日期标记：${ dateBadges ? '显示' : '隐藏' }`} type="normal" onPress={() => setDateBadges(!dateBadges)} />
        <BlockButton title={`周末禁用：${ disableWeekend ? '是' : '否' }`} type="normal" onPress={() => setDisableWeekend(!disableWeekend)} />
        <BlockButton title="调用 DatePickerDialog" type="primary" onPress={runDatePicker} />
      </ContainerWithGap>

      <Text style={styles.sectionTitle}>Drawer 参数</Text>
      <ContainerWithGap gap={8} viewStyle={styles.controlRow}>
        <BlockButton title={`type：${ drawerType }`} type="normal" onPress={() => setDrawerType(drawerType === 'elastic' ? 'fixed' : 'elastic')} />
        <BlockButton title={`heightLevel：${ heightLevel }`} type="normal" onPress={() => setHeightLevel(heightLevel === 'medium' ? 'high' : 'medium')} />
        <BlockButton title={`左侧图标：${ drawerLeftIconType }`} type="normal" onPress={() => setDrawerLeftIconType(drawerLeftIconType === 'cancel' ? 'back' : 'cancel')} />
        <BlockButton title={`右侧图标：${ drawerRightIconType }`} type="normal" onPress={() => setDrawerRightIconType(drawerRightIconType === 'none' ? 'more' : drawerRightIconType === 'more' ? 'confirm' : 'none')} />
        <BlockButton title="调用 Drawer" type="primary" onPress={runDrawer} />
        <BlockButton title="立即关闭当前弹窗" type="normal" onPress={() => hyperOSDialog.hide()} />
        <BlockButton title="立即关闭当前抽屉" type="normal" onPress={() => hyperOSDrawer.hide()} />
      </ContainerWithGap>
      <Text style={styles.resultText}>结果：{lastResult}</Text>
    </ScrollView>
  );
};

const styles = dynamicStyleSheet({
  container: { flex: 1, backgroundColor: colorToken.surfacePageLow },
  content: { alignItems: 'center', paddingHorizontal: 16, paddingTop: 16, paddingBottom: 40 },
  contextText: { width: '100%', maxWidth: 420, marginBottom: 16, textAlign: 'center', color: colorToken.contentSecondaryNormal, fontSize: 13 },
  sectionTitle: { width: '100%', maxWidth: 420, fontSize: 18, color: colorToken.contentPrimaryNormal, marginBottom: 12, textAlign: 'center' },
  controlRow: { width: '100%', maxWidth: 420, marginBottom: 28, alignItems: 'center' },
  customContent: { paddingHorizontal: 24, paddingBottom: 24 },
  drawerContent: { minHeight: 180, paddingHorizontal: 24, paddingBottom: 24 },
  drawerDescription: { fontSize: 15, color: colorToken.contentPrimaryNormal, marginBottom: 16 },
  inputPrefix: { color: colorToken.contentSecondaryNormal, fontSize: 15 },
  resultText: { width: '100%', maxWidth: 420, fontSize: 15, color: colorToken.contentPrimaryNormal, textAlign: 'center' },
});

export default FunctionalDialogConfigDemo;
