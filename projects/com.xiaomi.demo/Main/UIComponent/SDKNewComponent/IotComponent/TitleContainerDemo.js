// TitleContainerDemo previews public HyperOS component behavior.
'use strict';

import React, { useState, cloneElement, useEffect } from 'react';
import { View, Text, ScrollView, Image } from 'react-native';
import { CardHeader, colorToken, Fonts, SubtitleGroup } from 'miot/ui/hyperOSUI';
import TestComponent from '../testComponent';
import { dynamicStyleSheet } from 'miot/ui/Style';
import { Circle } from 'miot/ui/icons';
import NavigationBar from 'miot/ui/NavigationBar';

const longTitle = '标题标题标题标题标题标题标题标题标题标题标题标题标题标题标题标题标题标题标题标题标题标题标题标题标题标题标题标题标题标题标题标题标题标题标题标题标题标题标题标题标题标题标题标题标题标题标题标题';
const longSubtitle = '列表副文字列表副文字列表副文字列表副文字列表副文字列表副文字列表副文字列表副文字列表副文字列表副文字列表副文字列表副文字列表副文字列表副文字列表副文字列表副文字列表副文字列表副文字';
const longValueText = '状态状态状态状态状态状态状态状态状态状态状态状态状态状态状态状态状态状态状态状态状态';

const sourceData1 = [
  {
    index: 1,
    leadingIcon: <Circle width={18} height={18} fill={colorToken.contentPrimaryNormal} />,
    title: '标题',
  },
  {
    title: '标题',
    leadingIcon: <Circle width={18} height={18} fill={colorToken.contentPrimaryNormal} />,
    titleStatus: '状态说明',
  },
  {
    index: 3,
    leadingIcon: <Circle width={18} height={18} fill={colorToken.contentPrimaryNormal} />,
    title: '标题',
    subtitle: '列表副文字',
    onPress: () => console.log(4),
    actionType: 'switch',
  },
  {
    index: 4,
    leadingIcon: <Circle width={18} height={18} fill={colorToken.contentPrimaryNormal} />,
    title: '标题',
    subtitle: <SubtitleGroup subtitles={['列表副文字', '列表副文字']}/>,
    badge: false,
    onPress: () => console.log(4),
  },
  {
    index: 5,
    leadingIcon: <Circle width={18} height={18} fill={colorToken.contentPrimaryNormal} />,
    title: '标题',
    subtitle: <SubtitleGroup subtitles={['列表副文字', '列表副文字', '列表副文字']}/>,
    value: '状态',
    badge: true,
    onPress: () => console.log(4),
  },
  {
    index: 6,
    leadingIcon: <Circle width={18} height={18} fill={colorToken.contentPrimaryNormal} />,
    title: '标题',
    titleStatus: <View style={{ width: 14, height: 14, backgroundColor: colorToken.accentYellowFill, borderRadius: 2 }}></View>,
    actionType: 'switch',
  },
];

const sourceData2 = [
  {
    index: 1,
    title: '标题',
  },
  {
    title: '标题',
    titleStatus: '状态说明',
  },
  {
    index: 3,
    title: '标题',
    subtitle: '列表副文字',
    onPress: () => console.log(4),
    actionType: 'switch',
  },
  {
    index: 4,
    title: '标题',
    subtitle: <SubtitleGroup subtitles={['列表副文字', '列表副文字']}/>,
    badge: false,
    onPress: () => console.log(4),
  },
  {
    index: 5,
    title: '标题',
    subtitle: <SubtitleGroup subtitles={['列表副文字', '列表副文字', '列表副文字']}/>,
    value: '状态',
    badge: true,
    onPress: () => console.log(4),
  },
  {
    index: 6,
    title: '标题',
    titleStatus: <View style={{ width: 14, height: 14, backgroundColor: colorToken.accentYellowFill, borderRadius: 2 }}></View>,
    actionType: 'switch',
  },
];

const source2Data1 = [
  {
    index: 1,
    leadingIcon: <Circle width={18} height={18} fill={colorToken.contentPrimaryNormal} />,
    title: longTitle,
  },
  {
    title: '标题标题标题标题标题标题',
    leadingIcon: <Circle width={18} height={18} fill={colorToken.contentPrimaryNormal} />,
    titleStatus: '状态说明',
  },
  {
    index: 3,
    leadingIcon: <Circle width={18} height={18} fill={colorToken.contentPrimaryNormal} />,
    title: longTitle,
    subtitle: longSubtitle,
    onPress: () => console.log(4),
    actionType: 'switch',
  },
  {
    index: 4,
    leadingIcon: <Circle width={18} height={18} fill={colorToken.contentPrimaryNormal} />,
    title: longTitle,
    subtitle: <SubtitleGroup subtitles={[longSubtitle, longSubtitle]}/>,
    badge: false,
    onPress: () => console.log(4),
  },
  {
    index: 5,
    leadingIcon: <Circle width={18} height={18} fill={colorToken.contentPrimaryNormal} />,
    title: longTitle,
    subtitle: <SubtitleGroup subtitles={[longSubtitle, longSubtitle, longSubtitle]}/>,
    value: longValueText,
    badge: true,
    onPress: () => console.log(4),
  },
  {
    index: 6,
    leadingIcon: <Circle width={18} height={18} fill={colorToken.contentPrimaryNormal} />,
    title: longTitle,
    titleStatus: <View style={{ width: 14, height: 14, backgroundColor: colorToken.accentYellowFill, borderRadius: 2 }}></View>,
    actionType: 'switch',
  },
];

const source2Data2 = [
  {
    index: 1,
    title: longTitle,
  },
  {
    title: longTitle,
    titleStatus: '状态说明状态说明状态说明状态说明状态说明状态说明',
  },
  {
    index: 3,
    title: longTitle,
    subtitle: longSubtitle,
    onPress: () => console.log(4),
    actionType: 'switch',
  },
  {
    index: 4,
    title: longTitle,
    subtitle: <SubtitleGroup subtitles={[longSubtitle, longSubtitle]}/>,
    badge: false,
    onPress: () => console.log(4),
  },
  {
    index: 5,
    title: longTitle,
    subtitle: <SubtitleGroup subtitles={[longSubtitle, longSubtitle, longSubtitle]}/>,
    value: longValueText,
    badge: true,
    onPress: () => console.log(4),
  },
  {
    index: 6,
    title: longTitle,
    titleStatus: <View style={{ width: 14, height: 14, backgroundColor: colorToken.accentYellowFill, borderRadius: 2 }}></View>,
    actionType: 'switch',
  },
];

const TitleContainerDemo = ({ navigation }) => {

  useEffect(() => {
    navigation.setParams({
      right: [{ key: NavigationBar.ICON.MORE, onPress: () => navigation.navigate('CardHeaderConfigDemo', { title: 'CardHeader 配置调试' }) }],
    });
  }, []);

  const [state, setState] = useState({
    sourceData1: sourceData1,
    sourceData2: sourceData2,
    disabled: false,
    switchValue: false,
  });

  const transformData = (type) => {
    let data = [];
    switch (type) {
      case 1:
        data = {
          sourceData1: sourceData1,
          sourceData2: sourceData2,
        };
        break;
      case 2:
        data = {
          sourceData1: source2Data1,
          sourceData2: source2Data2,
        };
        break;
      default:
        data = {
          sourceData1: sourceData1,
          sourceData2: sourceData2,
        };
    }
    setState((item) => ({
      ...item,
      ...data,
    }));
  };

  const onChange = (val) => {
    setState((item) => ({
      ...item,
      switchValue: val,
    }));
  };
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={styles.container}>
        <Text style={styles.header}>卡片标题</Text>
        <Text style={styles.button} onPress={() => {
          transformData(1);
        }}>重置</Text>
        <Text style={styles.button} onPress={() => {
          transformData(2);
        }}>长标题</Text>
        <Text style={styles.button} onPress={() => {
          setState((item) => ({
            ...item,
            disabled: !state.disabled,
          }));
        }}>切换禁用态</Text>
        <Text style={styles.title}>无图标</Text>
        <View style={styles.data}>
          {state.sourceData2.map((item, index) => {
            let newProps = {};
            if (item.actionType === 'switch') {
              newProps = {
                checked: state.switchValue,
                onChange,
              };
            }
            return <CardHeader key={index} {...item} disabled={state.disabled} {...newProps}/>;
          })}
        </View>
        <Text style={styles.title}>有图标</Text>
        <View style={styles.data}>
          {state.sourceData1.map((item, index) => {
            return <CardHeader key={index} {...item} disabled={state.disabled} checked={state.switchValue} onChange={onChange}/>;
          })}
        </View>
        <View style={{ height: 28 }}/>
      </View>
    </ScrollView>
  );
};

const styles = dynamicStyleSheet({
  container: {
    paddingTop: 30,
    paddingHorizontal: 12,
    backgroundColor: colorToken.surfacePageLow,
  },
  header: {
    fontSize: 24,
    color: colorToken.contentPrimaryNormal,
    fontWeight: '500',
    paddingHorizontal: 15,
    marginBottom: 20,
  },
  text: {
    fontSize: 16,
    color: colorToken.contentPrimaryNormal,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  title: {
    color: colorToken.accentOsFill,
    paddingHorizontal: 16,
    paddingVertical: 6,
    marginTop: 12,
    ...Fonts.fontSystem13Regular,
  },
  button: {
    fontSize: 14,
    color: colorToken.contentPrimaryNormal,
    paddingHorizontal: 15,
    lineHeight: 24,
  },
  data: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: colorToken.surfaceCardPrimary,
  },
  caseContainer: {
    marginBottom: 12,
  },
});

export default TitleContainerDemo;
