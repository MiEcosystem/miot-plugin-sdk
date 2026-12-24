// ColorDemo previews public HyperOS component and token behavior.
import React, { useContext, useMemo, useState } from 'react';
import { View, Text, SectionList, StyleSheet } from 'react-native';
import { ConfigContext, defaultColorToken, Fonts, Input } from 'miot/ui/hyperOSUI';

export const colorSection = (name) => {
  if (name.startsWith('static')) return 'Reference / Static';
  if (name.startsWith('solid')) return 'Reference / ' + name.replace(/\d+$/, '');
  return 'Semantic / ' + name.match(/^[a-z]+/)[0];
};

export const colorSections = (tokens, query = '') => {
  const groups = {};
  Object.keys(tokens).filter(name => name.toLowerCase().includes(query.replace(/\s+/g, '').toLowerCase())).forEach(name => {
    const title = colorSection(name);
    if (!groups[title]) groups[title] = [];
    groups[title].push(name);
  });
  return Object.keys(groups).sort().map(title => ({
    title,
    data: groups[title].sort((left, right) => {
      const leftBase = left.replace(/\d+$/, '');
      const rightBase = right.replace(/\d+$/, '');
      return leftBase.localeCompare(rightBase) || Number(right.slice(rightBase.length) || 100) - Number(left.slice(leftBase.length) || 100);
    }),
  }));
};

const ColorDemo = () => {
  const { colorToken, colorScheme } = useContext(ConfigContext);
  const [query, setQuery] = useState('');
  const sections = useMemo(() => colorSections(defaultColorToken, query), [query]);
  const visibleCount = sections.reduce((total, section) => total + section.data.length, 0);
  return (
    <View style={[styles.page, { backgroundColor: colorToken.surfacePageLow }]}>
      <View style={styles.header}>
        <Text style={[styles.heading, { color: colorToken.contentPrimaryNormal }]}>
          {'颜色 ' + visibleCount + ' / ' + Object.keys(defaultColorToken).length + ' · ' + colorScheme}
        </Text>
        <Input value={query} onChangeText={setQuery} keyboardType="ascii-capable" />
      </View>
      <SectionList
        sections={sections}
        keyExtractor={name => name}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        stickySectionHeadersEnabled={false}
        contentContainerStyle={styles.content}
        renderSectionHeader={({ section }) => (
          <Text style={[styles.heading, styles.section, { color: colorToken.contentPrimaryNormal }]}>{section.title + ' (' + section.data.length + ')'}</Text>
        )}
        renderItem={({ item: name }) => (
          <View style={[styles.card, { backgroundColor: colorToken.surfaceCardPrimary }]}>
            <Text selectable style={[styles.name, { color: colorToken.contentPrimaryNormal }]}>{name}</Text>
            <View style={styles.modes}>
              {['light', 'dark'].map(mode => (
                <View key={mode} style={styles.mode}>
                  <View style={[styles.swatch, { backgroundColor: defaultColorToken.surfaceCardPrimary[mode] }]}>
                    <View style={[styles.paint, { backgroundColor: defaultColorToken[name][mode] }]} />
                  </View>
                  <Text selectable style={[styles.value, { color: colorToken.contentSecondaryNormal }]}>
                    {mode + ' ' + defaultColorToken[name][mode].replace(/^xm/, '')}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  page: { flex: 1 },
  header: { paddingHorizontal: 16, paddingVertical: 12 },
  content: { paddingHorizontal: 16, paddingBottom: 32 },
  heading: { ...Fonts.fontSystem14Medium, marginBottom: 8 },
  section: { marginTop: 12 },
  card: { borderRadius: 12, padding: 12, marginBottom: 8 },
  name: { ...Fonts.fontSystem14Medium, marginBottom: 8 },
  modes: { flexDirection: 'row' },
  mode: { flex: 1, marginRight: 8 },
  swatch: { height: 32, borderRadius: 8, overflow: 'hidden' },
  paint: { flex: 1 },
  value: { ...Fonts.fontSystem12Regular, marginTop: 4 },
});

export default ColorDemo;
