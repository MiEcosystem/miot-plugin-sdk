"use strict";

import React, { useEffect } from "react";
import { ScrollView, Text, View } from "react-native";
import {
  CardContainer,
  ContainerWithGap,
  Fonts,
  ModuleTitle,
  colorToken,
} from "miot/ui/hyperOSUI";
import { dynamicStyleSheet } from "miot/ui/Style";
import NavigationBar from "miot/ui/NavigationBar";

const ModuleTitleDemo = ({ navigation }) => {
  useEffect(() => {
    navigation.setParams({
      right: [
        {
          key: NavigationBar.ICON.MORE,
          onPress: () =>
            navigation.navigate("ModuleTitleConfigDemo", {
              title: "ModuleTitle 配置调试",
            }),
        },
      ],
    });
  }, []);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.header}>ModuleTitle</Text>

      <ContainerWithGap gap={8}>
        <ModuleTitle title="设备控制" />
        <CardContainer>
          <View style={styles.cardContent}>
            <Text>单卡片模块</Text>
          </View>
        </CardContainer>
      </ContainerWithGap>

      <ContainerWithGap gap={8}>
        <ModuleTitle title="快捷入口" />
        <ContainerWithGap horizontal span={2} gap={8}>
          <CardContainer>
            <View style={styles.smallCard}>
              <Text>入口一</Text>
            </View>
          </CardContainer>
          <CardContainer>
            <View style={styles.smallCard}>
              <Text>入口二</Text>
            </View>
          </CardContainer>
        </ContainerWithGap>
      </ContainerWithGap>

      <ContainerWithGap gap={8}>
        <ModuleTitle title="长标题模块示例长标题模块示例长标题模块示例" />
        <CardContainer>
          <View style={styles.cardContent}>
            <Text>标题最多显示三行</Text>
          </View>
        </CardContainer>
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
  cardContent: {
    minHeight: 72,
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  smallCard: {
    minHeight: 64,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default ModuleTitleDemo;
