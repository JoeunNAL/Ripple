import { ThemedText } from '@/components/themed-text';
import { MindLogPalette } from '@/constants/theme';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

export default function MetricAverageItem({
  iconConfig,
  backgroundColor,
  label,
  average,
}: {
  iconConfig: {
    color: string;
    size: number;
    name: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  };
  backgroundColor: string;
  label: string;
  average: string;
}) {
  return (
    <View style={styles.container}>
      <View style={[styles.metricIcon, { backgroundColor }]}>
        <MaterialCommunityIcons
          name={iconConfig.name}
          size={iconConfig.size}
          color={iconConfig.color}
        />
      </View>
      <ThemedText style={styles.metricName}>{label}</ThemedText>
      <ThemedText style={styles.metricLargeValue}>
        {average}
        <ThemedText style={styles.metricScaleSuffix}> / 5</ThemedText>
      </ThemedText>
    </View>
  );
}

export const styles = StyleSheet.create({
  container: {
    borderRadius: 10,
  },
  metricIcon: {
    width: 70,
    height: 70,
    borderRadius: '50%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricCard: {
    width: '25%',
    alignItems: 'center',
    paddingHorizontal: 2,
  },
  metricName: {
    color: MindLogPalette.mutedText,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 12,
  },
  metricLargeValue: {
    fontSize: 23,
    fontWeight: '800',
    color: MindLogPalette.text,
    marginTop: 4,
    textAlign: 'center',
  },
  metricScaleSuffix: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
});
