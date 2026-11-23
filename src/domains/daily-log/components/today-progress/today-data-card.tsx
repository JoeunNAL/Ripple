import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MindLogPalette } from '@/constants/theme';
import { TodayDataList } from '@/domains/daily-log/components/today-progress/today-data-list';
import type { TodayDataCardProps } from '@/domains/daily-log/types/today-progress';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

export function TodayDataCard({ activeMetricProgress }: TodayDataCardProps) {
  return (
    <ThemedView style={styles.statusCard}>
      <View style={styles.cardHeading}>
        <View style={styles.cardTitleRow}>
          <MaterialCommunityIcons
            name="chart-bar"
            size={22}
            color={MindLogPalette.primary}
          />
          <ThemedText type="subtitle" style={styles.cardTitle}>
            오늘의 데이터
          </ThemedText>
        </View>
        <ThemedText style={styles.cardDescription}>
          오늘이 지나기 전에 남은 기록을 완성해 보세요.
        </ThemedText>
      </View>

      {/* 항목 리스트 */}
      <TodayDataList activeMetricProgress={activeMetricProgress} />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  statusCard: {
    flex: 0,
    borderRadius: 24,
    padding: 18,
    paddingTop: 23,
    backgroundColor: MindLogPalette.surface,
    borderColor: MindLogPalette.border,
    borderWidth: 1,
    shadowColor: '#000000',
    shadowOpacity: 0.05,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 12 },
    elevation: 5,
    gap: 8,
  },
  cardHeading: {
    gap: 6,
    marginBottom: 5,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  cardTitle: {
    letterSpacing: 0.2,
    color: MindLogPalette.text,
  },
  cardDescription: {
    color: MindLogPalette.mutedText,
    fontSize: 14,
    lineHeight: 21,
  },
});
