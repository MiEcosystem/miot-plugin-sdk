"use strict";

import React from "react";
import { View } from "react-native";
import { ModuleTitle, colorToken } from "miot/ui/hyperOSUI";
import TestComponent from "../testComponent";
import { dynamicStyleSheet } from "miot/ui/Style";

const propConfigs = [
  {
    name: "title",
    type: "string",
    defaultValue: "模块标题",
    category: "content",
  },
];

const ModuleTitleConfigDemo = () => (
  <View style={styles.container}>
    <TestComponent
      component={ModuleTitle}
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

export default ModuleTitleConfigDemo;
