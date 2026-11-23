import { ThemedText } from '@/components/themed-text';
import { MindLogPalette } from '@/constants/theme';
import type { TodayProgressBadgeProps } from '@/domains/daily-log/types/today-progress';
import { StyleSheet, View } from 'react-native';
import { ProgressRing } from 'react-native-chart-kit/v2';

export function TodayProgressBadge({
  completedItemCount,
  totalCount,
}: TodayProgressBadgeProps) {
  const progress = totalCount > 0 ? completedItemCount / totalCount : 0;

  return (
    <View style={styles.progressBadge}>
      <View style={styles.progressChart}>
        <ProgressRing
          value={Math.max(0, Math.min(1, progress))}
          width={120} // 원의 크기가 82에 맞추기 위한 수치
          height={120}
          radius={37}
          strokeWidth={4}
          color={MindLogPalette.primary}
          backgroundRingColor={MindLogPalette.ringTrack}
          animation={false}
        />
      </View>
      <View style={styles.progressContent}>
        <View style={styles.progressCountRow}>
          <ThemedText style={styles.progressCount}>
            {completedItemCount}
          </ThemedText>
          <ThemedText style={styles.progressTotal}> / {totalCount}</ThemedText>
        </View>
        <ThemedText style={styles.progressLabel}>완료</ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  progressBadge: {
    width: 82,
    height: 82,
    borderRadius: 41,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: MindLogPalette.surface,
    overflow: 'hidden',
    position: 'relative',
  },
  progressChart: {
    position: 'absolute',
    left: -19, // (82 - 120) / 2 = -19
    top: -19,
    width: 120,
    height: 120,
  },
  progressContent: {
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ translateY: 5 }],
  },
  progressCountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  progressCount: {
    color: MindLogPalette.primary,
    fontSize: 25,
    fontWeight: '700',
  },
  progressTotal: {
    color: MindLogPalette.mutedText,
    fontSize: 16,
    fontWeight: '700',
  },
  progressLabel: {
    color: MindLogPalette.primary,
    fontSize: 14,
    fontWeight: '600',
  },
});
