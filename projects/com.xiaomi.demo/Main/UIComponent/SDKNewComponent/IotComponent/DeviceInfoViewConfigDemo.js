"use strict";

import React, { useMemo } from "react";
import { View } from "react-native";
import { Device } from "miot";
import { DeviceInfoView, colorToken } from "miot/ui/hyperOSUI";
import { Cold, SliderIcon } from "mhui-rn/dist/icons";
import TestComponent from "../testComponent";
import { dynamicStyleSheet } from "miot/ui/Style";

// 不能在模块顶层求值：Device.iconURL 是 bridge 启动时的 native 快照，顶层取会冻结住空值
const buildPropConfigs = (deviceImage) => [
  {
    name: "imageSource",
    type: "pass",
    category: "content",
    defaultValue: deviceImage,
    passOptions: [
      { label: "当前设备图", value: deviceImage },
      { label: "无效地址（加载失败）", value: { uri: "https://invalid.example.com/not_found.png" } },
      { label: "不传", value: undefined },
    ],
  },
  {
    name: "mainInfo",
    type: "pass",
    category: "content",
    defaultValue: [{ title: "运行中", subtitle: "已运行 2 小时" }],
    passOptions: [
      { label: "0 项", value: undefined },
      { label: "1 项", value: [{ title: "运行中", subtitle: "已运行 2 小时" }] },
      {
        label: "2 项",
        value: [
          { title: "26℃", subtitle: "室内温度" },
          { title: "45%", subtitle: "室内湿度" },
        ],
      },
      { label: "1 项无副标题", value: [{ title: "已关闭" }] },
      {
        label: "1 项长文案",
        value: [{ title: "设备名称很长很长很长很长很长很长很长很长很长很长很长很长很长", subtitle: "副标题很长很长很长很长很长很长很长很长很长很长很长很长很长很长很长" }],
      },
      {
        label: "3 项（只取前 2 项）",
        value: [{ title: "A", subtitle: "第 1 项" }, { title: "B", subtitle: "第 2 项" }, { title: "C", subtitle: "第 3 项" }],
      },
    ],
  },
  {
    name: "noteType",
    type: "enum",
    enumOptions: ["none", "custom"],
    defaultValue: "custom",
    category: "state",
  },
  { name: "noteText", type: "string", defaultValue: "滤芯剩余 30 天", category: "content" },
  {
    name: "noteIcon",
    type: "pass",
    category: "content",
    defaultValue: undefined,
    passOptions: [
      { label: "无图标", value: undefined },
      { label: "Cold", value: <Cold /> },
      { label: "SliderIcon", value: <SliderIcon /> },
    ],
  },
];

const DeviceInfoViewConfigDemo = () => {
  const propConfigs = useMemo(() => buildPropConfigs(Device.iconURL ? { uri: Device.iconURL } : undefined), []);
  return (
    <View style={styles.container}>
      <TestComponent
        component={DeviceInfoView}
        propConfigs={propConfigs}
        showPreviewBg={false}
      />
    </View>
  );
};

const styles = dynamicStyleSheet({
  container: {
    flex: 1,
    backgroundColor: colorToken.surfacePageLow,
  },
});

export default DeviceInfoViewConfigDemo;
