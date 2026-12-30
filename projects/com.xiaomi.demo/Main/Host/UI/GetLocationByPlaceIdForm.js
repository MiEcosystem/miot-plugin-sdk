'use strict';

import React from 'react';
import { Modal, ScrollView, StyleSheet, Text, TextInput, TouchableHighlight, View } from 'react-native';

// placeId 查经纬度调试表单：每个输入框对应一个入参，不输入就不传该参数
// 用于调试 Host.locale.getLocationByPlaceId（since 10122）
const FIELDS = [
  { key: 'placeId', label: 'placeId 谷歌地图地点 ID', placeholder: '不填不传' },
  { key: 'apiKey', label: 'apiKey 谷歌地图 apiKey', placeholder: '不填不传' },
];

// 结果 toast 显示时长
const TOAST_DURATION = 10000;

export default class GetLocationByPlaceIdForm extends React.Component {

  constructor(props) {
    super(props);
    this.state = { values: {}, toastText: '' };
  }

  componentWillUnmount() {
    this._toastTimer && clearTimeout(this._toastTimer);
  }

  _buildParams() {
    const params = {};
    FIELDS.forEach(({ key }) => {
      const value = (this.state.values[key] || '').trim();
      if (value) {
        params[key] = value;
      }
    });
    return params;
  }

  // 显示结果 toast，10 秒后自动消失
  _showToast(text) {
    this._toastTimer && clearTimeout(this._toastTimer);
    this.setState({ toastText: text });
    this._toastTimer = setTimeout(() => {
      this.setState({ toastText: '' });
    }, TOAST_DURATION);
  }

  _onConfirm = () => {
    const params = this._buildParams();
    console.log(`[${ this.props.methodName }] 入参:`, JSON.stringify(params));
    this.props.onClose();
    Promise.resolve()
      .then(() => this.props.onSubmit(params))
      .then((res) => {
        console.log(`[${ this.props.methodName }] 结果:`, JSON.stringify(res));
        this._showToast(`${ this.props.methodName } 结果:\n${ JSON.stringify(res, null, 2) }`);
      })
      .catch((err) => {
        console.log(`[${ this.props.methodName }] 异常:`, err);
        this._showToast(`${ this.props.methodName } 异常:\n${ err && err.message ? err.message : JSON.stringify(err) }`);
      });
  };

  render() {
    const { visible, methodName, onClose } = this.props;
    return [
      <Modal key="form" visible={visible} transparent={true} animationType="fade" onRequestClose={onClose}>
        <View style={styles.mask}>
          <View style={styles.panel}>
            <Text style={styles.header}>{methodName}</Text>
            <ScrollView style={styles.scroll} keyboardShouldPersistTaps="handled">
              {FIELDS.map(({ key, label, placeholder }) => (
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
