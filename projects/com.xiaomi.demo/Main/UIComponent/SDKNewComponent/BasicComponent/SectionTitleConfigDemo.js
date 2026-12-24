"use strict";

import React from "react";
import { Text, View } from "react-native";
import { SectionTitle, colorToken, showToast } from "miot/ui/hyperOSUI";
import TestComponent from "../testComponent";
import { dynamicStyleSheet } from "miot/ui/Style";

const propConfigs = [
  {
    name: "title",
    type: "string",
    defaultValue: "分区标题",
    category: "content",
  },
  {
    name: "titleSize",
    type: "enum",
    enumOptions: ["small", "medium", "large"],
    defaultValue: "small",
    category: "content",
  },
  {
    name: "actionType",
    type: "enum",
    enumOptions: ["none", "custom"],
    defaultValue: "none",
    category: "state",
  },
  {
    name: "onPress",
    type: "pass",
    defaultValue: () => showToast("标题点击"),
    category: "interaction",
  },
  {
    name: "customRender",
    type: "pass",
    category: "render",
    passOptions: [
      {
        label: "编辑文字",
        value: (
          <Text style={{ color: colorToken.accentGreenContent }}>编辑</Text>
        ),
      },
    ],
  },
];

const SectionTitleConfigDemo = () => (
  <View style={styles.container}>
    <TestComponent
      component={SectionTitle}
      propConfigs={propConfigs}
      showPreviewBg={false}
    />
  </View>
);

const styles = dynamicStyleSheet({
  container: {
    flex: 1,
    backgroundColor: colorToken.surfacePageLow,
  },
});

export default SectionTitleConfigDemo;
