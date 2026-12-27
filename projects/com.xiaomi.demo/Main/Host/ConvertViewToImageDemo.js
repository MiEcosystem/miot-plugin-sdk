'use strict';

import React from 'react';
import {
  findNodeHandle,
  Image,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableHighlight,
  View,
} from 'react-native';
import { Device, Host } from 'miot';
import Logger from '../Logger';

const SHAPE_SIZE = 64;

const SHAPES = [
  { key: 'square', name: '方形' },
  { key: 'rounded', name: '圆角' },
  { key: 'circle', name: '圆形' },
  { key: 'triangle', name: '三角' },
];

// 最后一个是 50% 透明度，用于验证 PNG 是否保留 alpha
const COLORS = ['#FF6B6B', '#4ECDC4', '#FFD93D', '#6C5CE7', '#333333', '#32BAC080'];

export default class ConvertViewToImageDemo extends React.Component {

  constructor(props) {
    super(props);
    this.state = {
      imagePath: null,
      imageName: null,
      inputText: '',
      shape: 'square',
      color: COLORS[0],
      transparentBg: false,
      result: '',
      saveResult: '',
    };
    Logger.trace(this);
  }

  // 将一个普通 View（非 ScrollView）离屏渲染成 PNG
  // 签名：convertViewToImage(viewRef, outputFileName, deviceID, params)
  _convertViewToImage = () => {
    const viewRef = findNodeHandle(this.targetView);
    const outputFileName = `convert_${ new Date().getTime() }.png`;
    // params 为预埋扩展参数，当前版本暂不使用
    const params = {};
    Host.file.convertViewToImage(viewRef, outputFileName, Device.deviceID, params)
      .then((imagePath) => {
        this.setState({ imagePath, imageName: outputFileName, result: `成功：${ imagePath }`, saveResult: '' });
      })
      .catch((error) => {
        this.setState({ result: `失败：${ JSON.stringify(error) }` });
      });
  };

  // 把生成的 PNG 保存到系统相册（参数是存储目录下的文件名，不是绝对路径）
  _saveToAlbum = () => {
    const { imageName } = this.state;
    if (!imageName) {
      return;
    }
    Host.file.saveImageToPhotosAlbum(imageName)
      .then(() => {
        this.setState({ saveResult: '已保存到系统相册' });
      })
      .catch((error) => {
        this.setState({ saveResult: `保存失败：${ JSON.stringify(error) }` });
      });
  };

  // 按选中的形状和颜色渲染图形
  _renderShape() {
    const { shape, color } = this.state;
    if (shape === 'triangle') {
      // 用 border 画三角形
      return (
        <View style={[styles.triangle, { borderBottomColor: color }]} />
      );
    }
    const radius = { square: 0, rounded: 12, circle: SHAPE_SIZE / 2 }[shape];
    return (
      <View style={[styles.shape, { backgroundColor: color, borderRadius: radius }]} />
    );
  }

  render() {
    return (
      <View style={styles.container}>
        <ScrollView style={styles.scroll} keyboardShouldPersistTaps="handled">
          <Text style={styles.desc}>
            将下方这个普通 View（非 ScrollView）离屏渲染成 PNG。
            用于验证 Host.file.convertViewToImage。
          </Text>

          {/* 输入的文字会实时显示在目标 View 里，截图时一并渲染 */}
          <TextInput
            style={styles.input}
            placeholder="输入文字，目标 View 会实时变化"
            value={this.state.inputText}
            onChangeText={(inputText) => this.setState({ inputText })}
            multiline
          />

          {/* 形状选择 */}
          <View style={styles.optionRow}>
            <Text style={styles.optionLabel}>形状</Text>
            {SHAPES.map((item) => (
              <TouchableHighlight
                key={item.key}
                style={[styles.chip, this.state.shape === item.key && styles.chipActive]}
                underlayColor="#e6f7f8"
                onPress={() => this.setState({ shape: item.key })}
              >
                <Text style={[styles.chipText, this.state.shape === item.key && styles.chipTextActive]}>
                  {item.name}
                </Text>
              </TouchableHighlight>
            ))}
          </View>

          {/* 颜色选择（含半透明，用于验证透明通道） */}
          <View style={styles.optionRow}>
            <Text style={styles.optionLabel}>颜色</Text>
            {COLORS.map((color) => (
              <TouchableHighlight
                key={color}
                style={[styles.swatch, this.state.color === color && styles.swatchActive]}
                underlayColor="transparent"
                onPress={() => this.setState({ color })}
              >
                <View style={[styles.swatchInner, { backgroundColor: color }]} />
              </TouchableHighlight>
            ))}
          </View>

          {/* 背景透明开关：打开后目标 View 无背景，用于验证 PNG 透明通道 */}
          <View style={styles.optionRow}>
            <Text style={styles.optionLabel}>背景透明</Text>
            <Switch
              value={this.state.transparentBg}
              onValueChange={(transparentBg) => this.setState({ transparentBg })}
            />
          </View>

          {/* 待截取的目标 View */}
          <View
            ref={(ref) => { this.targetView = ref; }}
            collapsable={false}
            style={[styles.target, this.state.transparentBg && styles.targetTransparent]}
          >
            <Text style={styles.targetTitle}>目标 View</Text>
            <Text style={this.state.inputText ? styles.customText : styles.targetText}>
              {this.state.inputText || '这是一个普通的 View，带透明通道。'}
            </Text>
            <View style={styles.shapeRow}>
              {this._renderShape()}
            </View>
          </View>

          <TouchableHighlight
            style={styles.button}
            underlayColor="#1a8cff"
            onPress={this._convertViewToImage}
          >
            <Text style={styles.buttonText}>离屏渲染截图</Text>
          </TouchableHighlight>

          {this.state.result ? (
            <Text style={styles.result}>{this.state.result}</Text>
          ) : null}

          {this.state.imageName ? (
            <TouchableHighlight
              style={styles.button}
              underlayColor="#1a8cff"
              onPress={this._saveToAlbum}
            >
              <Text style={styles.buttonText}>保存到相册</Text>
            </TouchableHighlight>
          ) : null}

          {this.state.saveResult ? (
            <Text style={styles.result}>{this.state.saveResult}</Text>
          ) : null}

          {this.state.imagePath ? (
            <Image
              style={styles.preview}
              // 回调返回的是绝对路径，不能用 {local}（local 会再拼一次存储目录前缀导致加载失败）
              source={{ uri: `file://${ this.state.imagePath }` }}
            />
          ) : null}
        </ScrollView>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  scroll: { flex: 1, padding: 16 },
  desc: { fontSize: 14, color: '#666', marginBottom: 16, lineHeight: 20 },
  target: {
    padding: 16,
    borderRadius: 8,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    marginBottom: 16,
  },
  targetTransparent: { backgroundColor: 'transparent', borderColor: 'transparent' },
  targetTitle: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  targetText: { fontSize: 14, color: '#555', marginBottom: 12 },
  customText: { fontSize: 18, color: '#32BAC0', fontWeight: 'bold', marginBottom: 12 },
  input: {
    minHeight: 44,
    maxHeight: 120,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    backgroundColor: '#ffffff',
    fontSize: 14,
    color: '#333',
    marginBottom: 16,
  },
  shapeRow: { flexDirection: 'row', alignItems: 'center', height: SHAPE_SIZE },
  shape: { width: SHAPE_SIZE, height: SHAPE_SIZE },
  triangle: {
    width: 0,
    height: 0,
    borderLeftWidth: SHAPE_SIZE / 2,
    borderRightWidth: SHAPE_SIZE / 2,
    borderBottomWidth: SHAPE_SIZE,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  optionRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', marginBottom: 12 },
  optionLabel: { fontSize: 14, color: '#333', marginRight: 8 },
  chip: {
    paddingHorizontal: 12,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    marginRight: 8,
  },
  chipActive: { borderColor: '#32BAC0', backgroundColor: '#e6f7f8' },
  chipText: { fontSize: 13, color: '#555' },
  chipTextActive: { color: '#32BAC0', fontWeight: 'bold' },
  swatch: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  swatchActive: { borderColor: '#333' },
  swatchInner: { width: 24, height: 24, borderRadius: 12 },
  button: {
    height: 48,
    borderRadius: 8,
    backgroundColor: '#32BAC0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  buttonText: { color: '#fff', fontSize: 16 },
  result: { fontSize: 13, color: '#333', marginBottom: 16 },
  preview: {
    width: 200,
    height: 200,
    resizeMode: 'contain',
    borderWidth: 1,
    borderColor: '#ccc',
    alignSelf: 'center',
  },
});
