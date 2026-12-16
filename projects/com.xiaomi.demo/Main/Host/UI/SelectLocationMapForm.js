'use strict';

import React from 'react';
import { DeviceEventEmitter, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableHighlight, View } from 'react-native';

// 地图选点调试表单：每个输入框对应一个入参，不输入就不传该参数
// 用于调试 Host.ui.openSelectLocationMapDialog（老地图 / 新地图 mapType=1）
const BASE_FIELDS = [
  { key: 'callbackEvent', label: 'callbackEvent 回调事件名', placeholder: '如 onSelectLocation，不填收不到结果' },
  { key: 'title', label: 'title 标题', placeholder: '不填不传' },
  { key: 'message', label: 'message 副标题', placeholder: '不填不传' },
  { key: 'homeId', label: 'homeId 家庭 ID', placeholder: '不填默认当前家庭' },
  { key: 'titleType', label: 'titleType 默认文案类型', placeholder: 'sunrise / sunset，不填不传' },
];

// 回调结果 toast 显示时长
const TOAST_DURATION = 10000;

// 新地图额外参数：mapType 默认填 1，apiKey 海外必传
const NEW_MAP_FIELDS = [
  { key: 'mapType', label: 'mapType 地图类型', placeholder: '0 老地图 / 1 新地图，不填不传', defaultValue: '1', isNumber: true },
  { key: 'apiKey', label: 'apiKey（mapType=1 海外必传）', placeholder: '不填不传' },
];

export default class SelectLocationMapForm extends React.Component {

  constructor(props) {
    super(props);
    const values = {};
    this._fields().forEach(({ key, defaultValue }) => {
      if (defaultValue !== undefined) {
        values[key] = defaultValue;
      }
    });
    this.state = { values, toastText: '' };
    // 已注册监听的事件名 → subscription，页面卸载时统一移除
    this._subscriptions = {};
  }

  componentWillUnmount() {
    this._toastTimer && clearTimeout(this._toastTimer);
    Object.keys(this._subscriptions).forEach((name) => {
      this._subscriptions[name].remove();
    });
    this._subscriptions = {};
  }

  _fields() {
    return this.props.withApiKey ? [...BASE_FIELDS, ...NEW_MAP_FIELDS] : BASE_FIELDS;
  }

  _buildParams() {
    const params = {};
    this._fields().forEach(({ key, isNumber }) => {
      const value = (this.state.values[key] || '').trim();
      if (value) {
        params[key] = isNumber ? Number(value) : value;
      }
    });
    return params;
  }

  // 同一个事件名只注册一次监听
  _listen(eventName) {
    if (!eventName || this._subscriptions[eventName]) {
      return;
    }
    this._subscriptions[eventName] = DeviceEventEmitter.addListener(eventName, (res) => {
      console.log(`[${ this.props.methodName }] ${ eventName } 回调:`, JSON.stringify(res));
      this._showToast(`${ eventName } 回调:\n${ JSON.stringify(res, null, 2) }`);
    });
  }

  // 显示回调结果 toast，10 秒后自动消失
  _showToast(text) {
    this._toastTimer && clearTimeout(this._toastTimer);
    this.setState({ toastText: text });
    this._toastTimer = setTimeout(() => {
      this.setState({ toastText: '' });
    }, TOAST_DURATION);
  }

  _onConfirm = () => {
    const params = this._buildParams();
    this._listen(params.callbackEvent);
    console.log(`[${ this.props.methodName }] 入参:`, JSON.stringify(params));
    this.props.onClose();
    // 等表单关闭后再打开原生弹框，避免两个弹层叠加
    setTimeout(() => {
      this.props.onSubmit(params);
    }, 300);
  };

  render() {
    const { visible, methodName, onClose } = this.props;
    return [
      <Modal key="form" visible={visible} transparent={true} animationType="fade" onRequestClose={onClose}>
        <View style={styles.mask}>
          <View style={styles.panel}>
            <Text style={styles.header}>{methodName}</Text>
            <ScrollView style={styles.scroll} keyboardShouldPersistTaps="handled">
              {this._fields().map(({ key, label, placeholder }) => (
                <View key={key} style={styles.field}>
                  <Text style={styles.label}>{label}</Text>
                  <TextInput
                    style={styles.input}
                    value={this.state.values[key] || ''}
                    placeholder={placeholder}
                    autoCapitalize="none"
                    autoCorrect={false}
                    onChangeText={(text) => this.setState({ values: { ...this.state.values, [key]: text } })}
                  />
                </View>
              ))}
            </ScrollView>
            <View style={styles.buttons}>
              <TouchableHighlight style={styles.button} underlayColor="#eeeeee" onPress={onClose}>
                <Text style={styles.cancel}>取消</Text>
              </TouchableHighlight>
              <TouchableHighlight style={styles.button} underlayColor="#eeeeee" onPress={this._onConfirm}>
                <Text style={styles.confirm}>确定</Text>
              </TouchableHighlight>
            </View>
          </View>
        </View>
      </Modal>,
      this.state.toastText ? (
        <View key="toast" style={styles.toast} pointerEvents="none">
          <Text style={styles.toastText}>{this.state.toastText}</Text>
        </View>
      ) : null,
    ];
  }
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    left: 24,
    right: 24,
    bottom: 60,
    backgroundColor: 'rgba(0,0,0,0.8)',
    borderRadius: 8,
    padding: 12,
  },
  toastText: {
    fontSize: 13,
    color: '#ffffff',
  },
  mask: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  panel: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    paddingTop: 16,
    maxHeight: '80%',
  },
  header: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    textAlign: 'center',
    marginBottom: 8,
  },
  scroll: {
    paddingHorizontal: 16,
  },
  field: {
    marginTop: 10,
  },
  label: {
    fontSize: 13,
    color: '#666666',
    marginBottom: 4,
  },
  input: {
    height: 40,
    borderWidth: 1,
    borderColor: '#dddddd',
    borderRadius: 6,
    paddingHorizontal: 8,
    fontSize: 14,
    color: '#333333',
  },
  buttons: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#eeeeee',
    marginTop: 16,
  },
  button: {
    flex: 1,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancel: {
    fontSize: 15,
    color: '#666666',
  },
  confirm: {
    fontSize: 15,
    color: '#32BAC0',
  },
});
