"use strict";

import React, { useEffect } from "react";
import { ScrollView, Text, View } from "react-native";
import {
  CardContainer,
  ContainerWithGap,
  Fonts,
  SectionTitle,
  colorToken,
  showToast,
} from "miot/ui/hyperOSUI";
import { dynamicStyleSheet } from "miot/ui/Style";
import NavigationBar from "miot/ui/NavigationBar";

const SectionTitleDemo = ({ navigation }) => {
  useEffect(() => {
    navigation.setParams({
      right: [
        {
          key: NavigationBar.ICON.MORE,
          onPress: () =>
            navigation.navigate("SectionTitleConfigDemo", {
              title: "SectionTitle 配置调试",
            }),
        },
      ],
    });
  }, []);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.header}>SectionTitle</Text>
      <ContainerWithGap gap={8}>
        <SectionTitle title="small 标题" />
        <CardContainer>
          <View style={styles.cardContent}>
            <Text>列表分组内容</Text>
          </View>
        </CardContainer>
      </ContainerWithGap>

      <ContainerWithGap gap={8}>
        <SectionTitle title="medium 标题" titleSize="medium" />
        <CardContainer>
          <View style={styles.cardContent}>
            <Text>中尺寸分组内容</Text>
          </View>
        </CardContainer>
      </ContainerWithGap>

      <ContainerWithGap gap={8}>
        <SectionTitle title="large 标题" titleSize="large" />
        <CardContainer>
          <View style={styles.cardContent}>
            <Text>大尺寸分组内容</Text>
          </View>
        </CardContainer>
      </ContainerWithGap>

      <ContainerWithGap gap={8}>
        <SectionTitle title="可点击标题" onPress={() => showToast("标题点击")} />
        <CardContainer>
          <View style={styles.cardContent}>
            <Text>点击标题查看交互状态</Text>
          </View>
        </CardContainer>
      </ContainerWithGap>

      <ContainerWithGap gap={8}>
        <SectionTitle
          title="带右侧操作"
          actionType="custom"
          customRender={
            <Text style={{ color: colorToken.accentGreenContent }}>编辑</Text>
          }
        />
        <CardContainer>
          <View style={styles.cardContent}>
            <Text>右侧支持轻量自定义内容</Text>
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
});

export default SectionTitleDemo;
