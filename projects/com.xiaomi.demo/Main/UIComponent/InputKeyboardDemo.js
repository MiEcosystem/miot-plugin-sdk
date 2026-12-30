'use strict';

import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Keyboard } from 'react-native';
import { Host } from 'miot';
import { colorToken, Fonts } from 'miot/ui/hyperOSUI';
import { Drawer } from 'mhui-rn/dist/hyperOS';
import { dynamicStyleSheet } from 'miot/ui';

// 验证 Host.pageKeyboardPersistTaps 开关前后的差异（iOS）。Android 不受影响。
//
// 开关关（等同改动前）：点输入框以外任意位置都收键盘，keyboardShouldPersistTaps 不生效。
// 开关开：
//   点击位置               never   handled          always
//   ScrollView 内空白       收起    收起              保持
//   ScrollView 内按钮       收起    保持，按钮响应     保持，按钮响应
//   ScrollView 外普通 View  收起    收起              收起
// 页面和 Drawer（RN Modal）表现一致。
//
// 操作：选模式 → 点输入框 → 分别点按钮 / 蓝色空白 / 橙色区域，看「焦点」和「按钮点击次数」。
// 日志前缀 [KB-DEMO]。

const kbLog = (...args) => console.log('[KB-DEMO]', ...args);

const MODES = ['never', 'handled', 'always'];

// 一套测试区域：蓝色是 ScrollView（受 keyboardShouldPersistTaps 控制），橙色是 ScrollView 外的普通 View
function TestArea({ where, mode }) {
  const [focused, setFocused] = useState(false);
  const [count, setCount] = useState(0);

  return (
    <View style={styles.area}>
      <Text style={styles.state}>
        {`[${ where }] 焦点：`}
        <Text style={focused ? styles.on : styles.off}>{focused ? 'focused' : 'blurred'}</Text>
        {`    按钮点击次数：${ count }`}
      </Text>

      {/* 放在 ScrollView 上方，避免被键盘遮挡 */}
      <View style={styles.outer} onTouchEnd={() => kbLog(`[${ where }] tap outer view, focused=${ focused }`)}>
        <Text style={styles.hint}>ScrollView 外普通 View（开关开也会收起）</Text>
      </View>

      <ScrollView
        style={styles.inner}
        contentContainerStyle={styles.innerContent}
        keyboardShouldPersistTaps={mode}
      >
        <Text style={styles.areaTitle}>{`ScrollView 内（keyboardShouldPersistTaps=${ mode }）`}</Text>
        <TextInput
          style={styles.input}
          placeholder="点这里弹出键盘"
          placeholderTextColor={colorToken.contentQuaternaryNormal}
          onFocus={() => {
            kbLog(`[${ where }] onFocus`);
            setFocused(true);
          }}
          onBlur={() => {
            kbLog(`[${ where }] onBlur`);
            setFocused(false);
          }}
        />
        <TouchableOpacity
          style={styles.btn}
          onPress={() => {
            kbLog(`[${ where }] button press, focused=${ focused }`);
            setCount((c) => c + 1);
          }}
        >
          <Text style={styles.btnText}>按钮（点击 +1）</Text>
        </TouchableOpacity>
        <View style={styles.blank}>
          <Text style={styles.hint}>ScrollView 内空白区</Text>
        </View>
      </ScrollView>
    </View>
  );
}

export default function InputKeyboardDemo() {
  const [persist, setPersist] = useState(false);
  const [mode, setMode] = useState('always');
  const [drawerVisible, setDrawerVisible] = useState(false);

  const togglePersist = () => {
    const next = !persist;
    Host.pageKeyboardPersistTaps(next)
      .then((res) => {
        kbLog(`pageKeyboardPersistTaps(${ next }) ok`, res);
        setPersist(next);
      })
      .catch((err) => kbLog(`pageKeyboardPersistTaps(${ next }) fail`, err));
  };

  useEffect(() => {
    const subs = ['keyboardWillShow', 'keyboardWillHide'].map((evt) => Keyboard.addListener(evt, () => kbLog(evt)));
    return () => {
      subs.forEach((s) => s.remove());
      // 离开页面时主动关闭，避免影响其他插件页
      Host.pageKeyboardPersistTaps(false).catch(() => null);
    };
  }, []);

  return (
    <View style={styles.page}>
      <TouchableOpacity style={[styles.chip, persist && styles.chipActive]} onPress={togglePersist}>
        <Text style={[styles.chipText, persist && styles.chipTextActive]}>
          {`Host.pageKeyboardPersistTaps：${ persist ? '开' : '关（改动前行为）' }`}
        </Text>
      </TouchableOpacity>

      <View style={styles.row}>
        {MODES.map((m) => (
          <TouchableOpacity key={m} style={[styles.chip, styles.modeChip, mode === m && styles.chipActive]} onPress={() => setMode(m)}>
            <Text style={[styles.chipText, mode === m && styles.chipTextActive]}>{m}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={[styles.chip, styles.drawerChip]} onPress={() => setDrawerVisible(true)}>
        <Text style={styles.chipText}>在 mhui Drawer（RN Modal）里测试 →</Text>
      </TouchableOpacity>

      <TestArea where="页面" mode={mode} />

      <Drawer visible={drawerVisible} onClose={() => setDrawerVisible(false)} title="mhui Drawer" type="fixed" heightLevel="high">
        <TestArea where="Drawer" mode={mode} />
      </Drawer>
    </View>
  );
}

const styles = dynamicStyleSheet({
  page: { flex: 1, padding: 16, backgroundColor: colorToken.surfacePageLow },
  row: { flexDirection: 'row' },
  chip: {
    paddingVertical: 8, paddingHorizontal: 12, borderRadius: 16, marginBottom: 8,
    backgroundColor: colorToken.fillPrimary, alignSelf: 'flex-start',
  },
  modeChip: { marginRight: 8 },
  drawerChip: { marginBottom: 4 },
  chipActive: { backgroundColor: colorToken.accentBlueFill },
  chipText: { ...Fonts.fontSystem14Regular, color: colorToken.contentPrimaryNormal },
  chipTextActive: { color: '#FFFFFF' },
  area: { flex: 1, minHeight: 360 },
  state: { ...Fonts.fontSystem14Regular, color: colorToken.contentSecondaryNormal, marginVertical: 8 },
  on: { color: colorToken.accentGreenContent },
  off: { color: colorToken.contentQuaternaryNormal },
  inner: { flex: 1, backgroundColor: '#D6E9FF', borderRadius: 8 },
  innerContent: { padding: 12 },
  areaTitle: { ...Fonts.fontSystem12Regular, color: colorToken.contentTertiaryNormal, marginBottom: 8 },
  input: {
    ...Fonts.fontSystem14Regular, color: colorToken.contentPrimaryNormal,
    height: 44, paddingHorizontal: 12, borderRadius: 8, backgroundColor: '#FFFFFF',
  },
  btn: { marginTop: 12, height: 40, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: '#3482FF' },
  btnText: { ...Fonts.fontSystem14Regular, color: '#FFFFFF' },
  blank: { height: 120, marginTop: 12, alignItems: 'center', justifyContent: 'center' },
  hint: { ...Fonts.fontSystem12Regular, color: colorToken.contentTertiaryNormal },
  outer: { height: 64, marginBottom: 8, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFE0B2' },
});
