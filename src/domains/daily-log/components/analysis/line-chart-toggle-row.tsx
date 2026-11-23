import { ThemedText } from '@/components/themed-text';
import { MindLogPalette } from '@/constants/theme';
import { LINE_CHART_LEGENDS } from '@/domains/daily-log/constants/analysis';
import { Pressable, StyleSheet, View } from 'react-native';

export interface LineChartToggleRowItem {
  label: string;
  key: string;
  color: {
    mine: string;
    sub: string;
  };
}

export interface LineChartToggleRowProps {
  selectedKeys: readonly string[];
  onPressMetric?: (key: string) => void;
  onToggleAll?: () => void;
}

export default function LineChartToggleRow({
  selectedKeys,
  onPressMetric,
  onToggleAll,
}: LineChartToggleRowProps) {
  const allVisible = selectedKeys.length === LINE_CHART_LEGENDS.length;
  return (
    <View style={styles.legendBoxRow}>
      <Pressable
        style={[
          styles.legendBox,
          styles.allButton,
          allVisible && styles.activeLegendBox,
        ]}
        onPress={onToggleAll}
      >
        <ThemedText style={styles.legendBoxText}>전체</ThemedText>
      </Pressable>
      {LINE_CHART_LEGENDS.map(el => {
        const isSelected = selectedKeys.includes(el.key);

        return (
          <Pressable
            style={[
              styles.legendBox,
              isSelected ? styles.activeLegendBox : styles.inactiveLegendBox,
              // { outlineColor: el.color.main },
            ]}
            key={el.key}
            onPress={() => onPressMetric?.(el.key)}
          >
            <ThemedText style={styles.legendBoxText}>
              {el.label.replace(' ', '\n')}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  legendBoxRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 8,
  },
  legendBox: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: MindLogPalette.border,
    backgroundColor: MindLogPalette.surface,
    paddingVertical: 12,
    paddingHorizontal: 6,
  },
  activeLegendBox: {
    backgroundColor: MindLogPalette.primaryPale,
    outline: 'solid',
    outlineWidth: 1,
    outlineColor: MindLogPalette.border,
  },
  inactiveLegendBox: {
    backgroundColor: MindLogPalette.surface,
    opacity: 0.78,
  },
  allButton: {
    maxWidth: 50,
    flexBasis: 50,
  },
  legendBoxText: {
    color: MindLogPalette.mutedText,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
});
