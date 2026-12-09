'use strict';

import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import NavigationBar from 'miot/ui/NavigationBar';
import {
  ActionCustomDialog,
  BlockButton,
  ContainerWithGap,
  colorToken,
  hyperOSDialog,
  hyperOSDrawer,
  useDialogController,
} from 'miot/ui/hyperOSUI';
import { dynamicStyleSheet } from 'miot/ui';

const pickerColumns = [
  { title: '模式', options: ['自动', '静音', '强力'], defaultValue: '自动' },
  { title: '时长', options: ['15 分钟', '30 分钟', '60 分钟'], defaultValue: '30 分钟' },
];

const formatDate = (date) =>
  `${ date.getFullYear() }-${ String(date.getMonth() + 1).padStart(2, '0') }-${ String(date.getDate()).padStart(2, '0') }`;

const GenericDialog = ({ visible, onDismiss }) => {
  const dialog = useDialogController();

  return (
    <ActionCustomDialog
      visible={visible}
      onDismiss={onDismiss}
      title="统一函数式弹窗"
      buttons={[{ title: '取消' }, { title: '确定' }]}
    >
      <View style={styles.customContent}>
        <Text style={styles.bodyText}>新弹窗复用公共 Dialog 底座，不需要新增 showXxx 方法。</Text>
        <BlockButton title="返回自定义值" type="normal" onPress={() => dialog.resolve('来自自定义弹窗')} />
      </View>
    </ActionCustomDialog>
  );
};

const FunctionalDialogDemo = ({ navigation }) => {
  const [lastResult, setLastResult] = useState('尚未调用');
  const headerConfigured = useRef(false);

  useEffect(() => {
    if (headerConfigured.current) return;
    headerConfigured.current = true;
    navigation.setParams({
      right: [
        {
          key: NavigationBar.ICON.MORE,
          onPress: () => navigation.navigate('FunctionalDialogConfigDemo', { title: '函数式弹窗配置调试' }),
        },
      ],
    });
  }, [navigation]);

  const showCommon = async() => {
    const result = await hyperOSDialog.showCommon({
      title: '通用确认',
      contentText: 'CommonDialog 支持正文、复选框和按钮 Promise。',
      showCheckbox: true,
      checkboxData: { text: '不再提示' },
      buttons: [{ title: '取消' }, { title: '确认', type: 'primary' }],
    });
    setLastResult(`Common: ${ result.action }, buttonIndex=${ String(result.buttonIndex) }`);
  };

  const showMessage = async() => {
    const result = await hyperOSDialog.showMessage({
      title: '删除设备',
      contentText: '删除后设备需要重新添加，是否继续？',
      buttons: [{ title: '取消' }, { title: '删除', type: 'warning' }],
    });
    setLastResult(`Message: ${ result.action }, buttonIndex=${ String(result.buttonIndex) }`);
  };

  const showInput = async() => {
    const result = await hyperOSDialog.showInput({
      title: '设备名称',
      inputProps: { value: '客厅设备', placeholder: '请输入设备名称', autoFocus: true },
    });
    setLastResult(`Input: ${ result.action }, value=${ result.value || '' }`);
  };

  const showPicker = async() => {
    const result = await hyperOSDialog.showPicker({ title: '运行设置', columns: pickerColumns });
    setLastResult(`Picker: ${ result.action }, value=${ result.value ? result.value.join(' / ') : '' }`);
  };

  const showDatePicker = async() => {
    const result = await hyperOSDialog.showDatePicker({
      title: '选择日期',
      defaultValue: new Date(2025, 1, 12),
      showLunarToggle: true,
    });
    setLastResult(`DatePicker: ${ result.action }, value=${ result.value instanceof Date ? formatDate(result.value) : '' }`);
  };

  const showCustom = () => {
    let dialogPromise;
    dialogPromise = hyperOSDialog.showCustom({
      title: '函数式 CustomDialog',
      children: (
        <View style={styles.customContent}>
          <Text style={styles.bodyText}>CustomDialog 不带默认按钮，可完全自定义内容操作。</Text>
          <BlockButton title="关闭 CustomDialog" type="normal" onPress={() => hyperOSDialog.hide(dialogPromise.id)} />
        </View>
      ),
    });
    dialogPromise.then((result) => setLastResult(`Custom: ${ result.action }`));
  };

  const showActionCustom = () => {
    let dialogPromise;
    dialogPromise = hyperOSDialog.showActionCustom({
      title: '函数式自定义弹窗',
      children: (
        <View style={styles.customContent}>
          <Text style={styles.bodyText}>children 可以和普通 React 弹窗一样组合。</Text>
          <BlockButton title="内容区域关闭" type="normal" onPress={() => hyperOSDialog.hide(dialogPromise.id)} />
        </View>
      ),
    });
    dialogPromise.then((result) => setLastResult(`ActionCustom: ${ result.action }`));
  };

  const showGeneric = async() => {
    const result = await hyperOSDialog.show(GenericDialog);
    setLastResult(`Generic: ${ result.action }, value=${ result.value || '' }`);
  };

  const showDrawer = () => {
    let drawerPromise;
    drawerPromise = hyperOSDrawer.show({
      title: '函数式抽屉',
      type: 'elastic',
      colorDepth: 'low',
      children: (
        <View style={styles.drawerContent}>
          <Text style={styles.bodyText}>抽屉由函数式 API 创建，不需要页面维护 visible。</Text>
          <BlockButton title="通过实例 id 关闭" type="normal" onPress={() => hyperOSDrawer.hide(drawerPromise.id)} />
        </View>
      ),
    });
    drawerPromise.then((result) => setLastResult(`Drawer: ${ result.action }`));
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>函数式弹窗调用</Text>
      <Text style={styles.description}>页面只负责发起调用并处理结果，不需要维护弹窗 visible。</Text>
      <ContainerWithGap gap={8} viewStyle={styles.buttonGroup}>
        <BlockButton title="显示 CommonDialog" type="primary" onPress={showCommon} />
        <BlockButton title="显示 MessageDialog" type="primary" onPress={showMessage} />
        <BlockButton title="显示 InputDialog" type="primary" onPress={showInput} />
        <BlockButton title="显示 PickerDialog" type="primary" onPress={showPicker} />
        <BlockButton title="显示 DatePickerDialog" type="primary" onPress={showDatePicker} />
        <BlockButton title="显示 CustomDialog" type="primary" onPress={showCustom} />
        <BlockButton title="显示 ActionCustomDialog" type="primary" onPress={showActionCustom} />
        <BlockButton title="显示通用 Dialog" type="primary" onPress={showGeneric} />
        <BlockButton title="显示 Drawer" type="primary" onPress={showDrawer} />
      </ContainerWithGap>
      <View style={styles.resultBox}>
        <Text style={styles.resultLabel}>最近一次结果</Text>
        <Text style={styles.resultText}>{lastResult}</Text>
      </View>
    </ScrollView>
  );
};

const styles = dynamicStyleSheet({
  container: { flex: 1, backgroundColor: colorToken.surfacePageLow },
  content: { alignItems: 'center', paddingHorizontal: 16, paddingTop: 24, paddingBottom: 40 },
  title: { width: '100%', maxWidth: 420, fontSize: 20, color: colorToken.contentPrimaryNormal, marginBottom: 8, textAlign: 'center' },
  description: { width: '100%', maxWidth: 420, fontSize: 14, color: colorToken.contentSecondaryNormal, marginBottom: 24, textAlign: 'center' },
  buttonGroup: { width: '100%', maxWidth: 420, marginBottom: 24, alignItems: 'center' },
  customContent: { paddingHorizontal: 24, paddingBottom: 24 },
  drawerContent: { minHeight: 160, paddingHorizontal: 24, paddingBottom: 24 },
  bodyText: { fontSize: 15, color: colorToken.contentPrimaryNormal, marginBottom: 16 },
  resultBox: { width: '100%', maxWidth: 420, padding: 16, backgroundColor: colorToken.surfaceCardPrimary, borderRadius: 12 },
  resultLabel: { fontSize: 13, color: colorToken.contentSecondaryNormal, marginBottom: 8 },
  resultText: { fontSize: 15, color: colorToken.contentPrimaryNormal },
});

export default FunctionalDialogDemo;
