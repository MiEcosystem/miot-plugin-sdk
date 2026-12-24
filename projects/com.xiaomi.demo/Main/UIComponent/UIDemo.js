"use strict";

import { MessageDialog } from "miot/ui";
import React from "react";
import {
  Image,
  ListView,
  PixelRatio,
  StyleSheet,
  Text,
  TouchableHighlight,
  View,
} from "react-native";
import Logger from "../Logger";

export default class UIDemo extends React.Component {
  constructor(props) {
    super(props);
    Logger.trace(this);
    let ds = new ListView.DataSource({
      rowHasChanged: (r1, r2) => r1 !== r2,
    });
    this.state = {
      dataSource: ds.cloneWithRows([
        { name: "标插SDK组件库", router: "SdkComponentDemo" },
        { name: '支持的字体列表', router: 'SupportedFont' },
        { name: '下载字体列表', router: 'DownloadFontDemo' },
        { name: '设置项改版-2022/03/21', router: 'Settings2022' },
        { name: "导航栏 TitleBar Demo", router: "TitleBarDemo" },
        { name: "新版导航栏 NavigationBar Demo", router: "NavigationBarDemo" },
        { name: "卡片 CardDemo", router: "CardDemoEntry" },
        { name: "列表 ListDemo", router: "ListDemoEntry" },
        { name: "tab导航栏使用", router: "TabBarDemo" },
        { name: "单选框", router: "RadioExample" },
        { name: "复选框", router: "CheckboxDemo" },
        { name: "拖拽选择档位组件", router: "GearExample" },
        { name: "开关", router: "SwitchDemo" },
        { name: "米家弹窗", router: "DialogExample" },
        { name: "时间选择器", router: "MHDatePickerDemo" },
        { name: "空白页面示例", router: "BlankPageEntry" },
        { name: "颜色选择", router: "ColorPicker" },
        { name: "拦截返回事件(Android Only)", router: "BackHandlerDemo" },
        { name: "第三方 toast 组件使用示例", router: "ToastExample" },
        { name: "ScrollView 吸附效果 demo", router: "Parallax" },
        { name: "Host.ui 原生导航", router: "NavigateUIDemo" },
        { name: "UIKitHome", router: "UIKitHome" },
        { name: "swiperDynamic", router: "swiperDynamic" },
        { name: "swiperLoadMinimal", router: "swiperLoadMinimal" },
        { name: "swiperPhone", router: "swiperPhone" },
        { name: "swiperSwiper", router: "swiperSwiper" },
        { name: "swiperNumber", router: "swiperNumber" },
        { name: "ProgressDemo", router: "ProgressDemo" },
        { name: "DialogTest", router: "DialogTest" },
        {
          name: "DialogTest2",
          router: "DialogTest2",
          messageDialog: (
            <MessageDialog
              message={"复用的消息对话框"}
              cancelable={true}
              cancel=""
              confirm={"确认"}
              visible={true}
            />
          ),
        },
        {
          name: "样式选择器",
          router: "DialogTest3",
          messageDialog: (
            <MessageDialog
              message={"再次复用消息对话框"}
              title="DialogTest3"
              cancelable={true}
              cancel="关闭"
              confirm={"确认"}
              visible={true}
            />
          ),
        },
        { name: "ImageCapInsetDemo", router: "ImageCapInsetDemo" },
        { name: "ImageButtonDemo", router: "ImageButtonDemo" },
        { name: "NumberSpinnerDemo", router: "NumberSpinnerDemo" },
        { name: "StringSpinnerDemo", router: "StringSpinnerDemo" },
        { name: "ColorPickerDemo", router: "ColorPickerDemo" },
        { name: "ColorSelectorDemo", router: "ColorSelectorDemo" },
        {
          name: "MiotAndroidScrollViewDemo(仅Android)",
          router: "MiotAndroidScrollViewDemo",
        },
        { name: "绝对定位点击测试", router: "AbsoluteTouch" },
        { name: "输入法软键盘适配测试", router: "SoftKeyboardAdapterTestDemo" },
        { name: "Input 键盘保持验证", router: "InputKeyboardDemo" },
        { name: "创建窗帘组", router: "CurtainGroupPage" },
        { name: "RobotMapDemo", router: "RobotMapDemo" },
        // { name: "SparkLines", router: "SparkLines" },
        // { name: "Tabs", router: "Tabs" },
        { name: "YMDDatePickerDemo", router: "YMDDatePickerDemo" },
      ]),
    };
  }

  render() {
    return (
      <View style={styles.container}>
        <ListView
          showsVerticalScrollIndicator={false}
          style={styles.list}
          dataSource={this.state.dataSource}
          renderRow={this._renderRow.bind(this)}
        />
      </View>
    );
  }

  _renderRow(rowData) {
    return (
      <TouchableHighlight
        underlayColor="#838383"
        onPress={() =>
          this._pressRow(rowData.router, rowData.name, rowData.messageDialog)
        }
      >
        <View>
          <View style={styles.rowContainer}>
            <Text style={styles.title}>{rowData.name}</Text>
            <Image
              style={styles.subArrow}
              source={require("../../Resources/sub_arrow.png")}
            />
          </View>
          <View style={styles.separator}></View>
        </View>
      </TouchableHighlight>
    );
  }

  _pressRow(router, name, messageDialog = {}) {
    console.log(`row${ router }clicked!`);
    this.props.navigation.navigate(router, {
      title: name,
      messageDialog: messageDialog,
    });
    Logger.trace(this, this._pressRow, { page: router, name: name });
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    borderTopColor: "#f1f1f1",
    borderTopWidth: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#ffffff",
    marginBottom: 0,
    marginTop: 0,
  },

  rowContainer: {
    height: 52,
    alignSelf: "stretch",
    flexDirection: "row",
    paddingLeft: 23,
    paddingRight: 23,
    alignItems: "center",
    flex: 1,
  },
  list: {
    alignSelf: "stretch",
  },

  title: {
    fontSize: 15,
    color: "#333333",
    alignItems: "center",
    flex: 1,
  },
  subArrow: {
    width: 7,
    height: 14,
  },
  separator: {
    height: 1 / PixelRatio.get(),
    backgroundColor: "#e5e5e5",
    marginLeft: 20,
  },
});
