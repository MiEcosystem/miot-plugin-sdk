// SpacingDemo previews public HyperOS component and token behavior.
import React, { useContext } from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { ConfigContext, Fonts, spaceToken } from 'miot/ui/hyperOSUI';

export const spacingGroup = name => /^spacing\d+$/.test(name) ? 'Reference' : 'Semantic';
export const spacingList = Object.entries(spaceToken).sort(([left, leftValue], [right, rightValue]) =>
  spacingGroup(left).localeCompare(spacingGroup(right)) || leftValue - rightValue || left.localeCompare(right));

const SpacingDemo = () => {
  const { colorToken } = useContext(ConfigContext);
  return (
    <ScrollView style={{ backgroundColor: colorToken.surfacePageLow }} contentContainerStyle={styles.content}>
      <Text style={[styles.heading, { color: colorToken.contentPrimaryNormal }]}>{'间距 ' + spacingList.length + ' · 不区分深浅色'}</Text>
      {spacingList.map(([name, value]) => (
        <View key={name} style={[styles.row, { backgroundColor: colorToken.surfaceCardPrimary }]}>
          <View style={styles.details}>
            <Text selectable style={[styles.name, { color: colorToken.contentPrimaryNormal }]}>{name}</Text>
            <Text style={[styles.value, { color: colorToken.contentSecondaryNormal }]}>{spacingGroup(name) + ' · ' + value}</Text>
          </View>
          <View style={styles.track}>
            <View style={{ width: value, height: 20, backgroundColor: colorToken.accentRedFill }} />
          </View>
        </View>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32 },
  heading: { ...Fonts.fontSystem14Medium, marginBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 12, marginBottom: 8 },
  details: { flex: 1 },
  name: { ...Fonts.fontSystem14Medium },
  value: { ...Fonts.fontSystem12Regular, marginTop: 4 },
  track: { width: 40, alignItems: 'center', marginLeft: 8 },
});

export default SpacingDemo;
