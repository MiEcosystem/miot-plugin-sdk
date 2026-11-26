'use strict';

import { Device, CrossDeviceEvent, Service } from 'miot';
import React from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View, ScrollView } from 'react-native';
import Logger from '../Logger';

// 默认测试设备：摄像机，prop.2.1 为 camera-control.on（插件里的关机键）
const DEFAULT_DID = '1212414268';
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

  // ---------- 设备信息 ----------

  _getDevice = async() => {
    const did = this.state.did.trim();
    try {
      const d = await Device.getCrossDevice(did);
      this.crossDevice = d;
      const info = {
        deviceID: d.deviceID, model: d.model, name: d.name, isOnline: d.isOnline,
        permitLevel: d.permitLevel, isOwner: d.isOwner, isShared: d.isShared,
        mac: d.mac, lastVersion: d.lastVersion, extra: d.extra,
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

          <Text style={styles.section}>4. 异常用例</Text>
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
