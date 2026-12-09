// RadiusDemo previews public HyperOS component and token behavior.
import React, { useContext } from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { ConfigContext, Fonts, radiusToken } from 'miot/ui/hyperOSUI';

export const radiusGroup = name => /^radius\d+$/.test(name) ? 'Reference' : 'Semantic';
export const radiusList = Object.entries(radiusToken).sort(([left, leftValue], [right, rightValue]) =>
  radiusGroup(left).localeCompare(radiusGroup(right)) || leftValue - rightValue || left.localeCompare(right));

const RadiusDemo = () => {
  const { colorToken } = useContext(ConfigContext);
  return (
    <ScrollView style={{ backgroundColor: colorToken.surfacePageLow }} contentContainerStyle={styles.content}>
      <Text style={[styles.heading, { color: colorToken.contentPrimaryNormal }]}>{'圆角 ' + radiusList.length + ' · 不区分深浅色'}</Text>
      {radiusList.map(([name, value]) => (
        <View key={name} style={styles.row}>
          <Text selectable style={[styles.name, { color: colorToken.contentPrimaryNormal }]}>{name}</Text>
          <Text style={[styles.value, { color: colorToken.contentSecondaryNormal }]}>{radiusGroup(name) + ' · ' + value}</Text>
          <View style={[styles.sample, { borderRadius: value, backgroundColor: colorToken.fillSecondary }]} />
        </View>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32 },
  heading: { ...Fonts.fontSystem14Medium, marginBottom: 12 },
  row: { marginBottom: 16 },
  name: { ...Fonts.fontSystem14Medium },
  value: { ...Fonts.fontSystem12Regular, marginTop: 4, marginBottom: 8 },
  sample: { height: 64 },
});

export default RadiusDemo;
