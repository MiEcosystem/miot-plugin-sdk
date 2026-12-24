"use strict";

import React, { useEffect } from "react";
import { ScrollView, Text } from "react-native";
import { Device } from "miot";
import {
  ContainerWithGap,
  DeviceInfoView,
  Fonts,
  colorToken,
} from "miot/ui/hyperOSUI";
import { dynamicStyleSheet } from "miot/ui/Style";
import NavigationBar from "miot/ui/NavigationBar";
import { Cold } from "mhui-rn/dist/icons";

const LONG_TITLE = "设备名称很长很长很长很长很长很长很长很长很长很长很长很长很长很长";
const LONG_SUBTITLE = "副标题内容很长很长很长很长很长很长很长很长很长很长很长很长很长很长很长很长";
const LONG_NOTE = "辅助信息文案很长很长很长很长很长很长很长很长很长很长很长很长很长很长很长很长很长很长很长";

const DeviceInfoViewDemo = ({ navigation }) => {
  useEffect(() => {
    navigation.setParams({
      right: [
        {
          key: NavigationBar.ICON.MORE,
          onPress: () =>
            navigation.navigate("DeviceInfoViewConfigDemo", {
              title: "DeviceInfoView 配置调试",
            }),
        },
      ],
    });
  }, []);

  const imageSource = Device.iconURL ? { uri: Device.iconURL } : undefined;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.header}>DeviceInfoView</Text>

      <ContainerWithGap gap={8} title="主信息数量">
        <DeviceInfoView imageSource={imageSource} noteType="custom" noteText="滤芯剩余 30 天" />
        <DeviceInfoView
          imageSource={imageSource}
          mainInfo={[{ title: "运行中", subtitle: "已运行 2 小时" }]}
          noteType="custom"
          noteText="滤芯剩余 30 天"
        />
        <DeviceInfoView
          imageSource={imageSource}
          mainInfo={[
            { title: "26℃", subtitle: "室内温度" },
            { title: "45%", subtitle: "室内湿度" },
          ]}
          noteType="custom"
          noteText="滤芯剩余 30 天"
        />
      </ContainerWithGap>

      <ContainerWithGap gap={8} title="辅助信息类型">
        <DeviceInfoView
          imageSource={imageSource}
          mainInfo={[{ title: "已关闭", subtitle: "定时 18:00 开启" }]}
        />
        <DeviceInfoView
          imageSource={imageSource}
          mainInfo={[{ title: "运行中", subtitle: "自动模式" }]}
          noteType="custom"
          noteText="滤芯剩余 30 天"
        />
        <DeviceInfoView
          imageSource={imageSource}
          mainInfo={[{ title: "运行中", subtitle: "制冷模式" }]}
          noteType="custom"
          noteText="节能模式"
          noteIcon={<Cold />}
        />
      </ContainerWithGap>

      <ContainerWithGap gap={8} title="长文案（最多 2 行）">
        <DeviceInfoView
          imageSource={imageSource}
          mainInfo={[{ title: LONG_TITLE, subtitle: LONG_SUBTITLE }]}
          noteType="custom"
          noteText={LONG_NOTE}
          noteIcon={<Cold />}
        />
        <DeviceInfoView
          imageSource={imageSource}
          mainInfo={[
            { title: LONG_TITLE, subtitle: LONG_SUBTITLE },
            { title: LONG_TITLE, subtitle: LONG_SUBTITLE },
          ]}
          noteType="custom"
          noteText="滤芯剩余 30 天"
        />
      </ContainerWithGap>

      <ContainerWithGap gap={8} title="图片加载失败">
        <DeviceInfoView
          imageSource={{ uri: "https://invalid.example.com/not_found.png" }}
          mainInfo={[{ title: "运行中", subtitle: "图片地址无效，不展示图片" }]}
          noteType="custom"
          noteText="滤芯剩余 30 天"
        />
      </ContainerWithGap>
    </ScrollView>
  );
};

const styles = dynamicStyleSheet({
  container: {
    flex: 1,
    backgroundColor: colorToken.surfacePageLow,
  },
  content: {
    paddingHorizontal: 12,
    paddingBottom: 32,
  },
  header: {
    ...Fonts.fontSystem24Medium,
    color: colorToken.contentPrimaryNormal,
    paddingVertical: 16,
  },
});

export default DeviceInfoViewDemo;
