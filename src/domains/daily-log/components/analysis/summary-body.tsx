import { ThemedText } from '@/components/themed-text';
import { MindLogPalette } from '@/constants/theme';
import MetricAverageItem, {
  styles as metricItemStyles,
} from '@/domains/daily-log/components/analysis/metric-average-item';
import {
  LINE_CHART_LEGENDS,
  SLEEP_LEGEND,
} from '@/domains/daily-log/constants/analysis';
import type { SummaryBodyProps } from '@/domains/daily-log/types/analysis';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

const recommendedSleepMinutes = 8 * 60;

function getSleepDeficit(averageSleepMinutes: number) {
  const difference = Math.abs(recommendedSleepMinutes - averageSleepMinutes);
  const formattedDifference = formatMinutesToKoreanTime(difference);

  if (averageSleepMinutes < recommendedSleepMinutes) {
    return `권장 시간(8시간)보다\n${formattedDifference} 부족해요.`;
  }
  if (averageSleepMinutes > recommendedSleepMinutes) {
    return `권장 시간(8시간)보다\n${formattedDifference} 많아요.`;
  }
  if (averageSleepMinutes === recommendedSleepMinutes) {
    return '권장 시간(8시간)과 같아요.';
  }

  return '';
}

function formatMinutesToKoreanTime(minute: number) {
  const integerMinute = Math.floor(Number(minute)) || 0;
  const hours = Math.floor(integerMinute / 60);
  const minutes = Math.floor(integerMinute % 60);

  const text = [
    hours > 0 ? `${hours}시간` : '',
    minutes > 0 ? `${minutes}분` : '',
  ]
    .filter(Boolean)
    .join(' ');

  return text || '0분';
}

export default function SummaryBody({
  metrics,
  averageSleep,
}: SummaryBodyProps) {
  return (
    <View>
      <View style={styles.summaryTop}>
        <View style={[metricItemStyles.metricIcon, styles.sleepSummaryIcon]}>
          <MaterialCommunityIcons
            name={SLEEP_LEGEND.icon.name}
            size={SLEEP_LEGEND.icon.size}
            color={SLEEP_LEGEND.icon.color}
          />
        </View>
        <View style={styles.summaryTextGroup}>
          <ThemedText style={styles.summaryTitle}>평균 수면시간</ThemedText>
          <View style={styles.summarySleepTime}>
            {averageSleep !== null && (
              <ThemedText style={styles.summaryTimePrefix}>약</ThemedText>
            )}
            <ThemedText style={styles.summaryAverageTime}>
              {averageSleep === null
                ? '수면 기록 필요'
                : formatMinutesToKoreanTime(averageSleep)}
            </ThemedText>
          </View>
          <View style={styles.sleepDeficitSpace}>
            {averageSleep !== null && (
              <ThemedText style={styles.sleepDeficit}>
                {getSleepDeficit(averageSleep)}
              </ThemedText>
            )}
          </View>
        </View>
      </View>

      <View style={styles.metricList}>
        {LINE_CHART_LEGENDS.map((el, idx) => {
          return (
            <View style={styles.metricCard} key={`${idx}${el.label}`}>
              <MetricAverageItem
                iconConfig={{
                  color: el.icon.color,
                  // color: el.color.main,
                  size: el.icon.size,
                  name: el.icon.name,
                }}
                // backgroundColor={el.color.sub}
                backgroundColor={el.icon.background}
                label={el.label.replace('\n', ' ')}
                average={
                  metrics[el.key] === null ? ' ' : metrics[el.key]!.toFixed(1)
                }
              />
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  summaryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 25,
  },
  sleepSummaryIcon: {
    marginLeft: 3,
    marginRight: 15,
    backgroundColor: SLEEP_LEGEND.icon.background,
  },
  summaryTextGroup: {
    flex: 1,
    alignItems: 'flex-start',
  },
  summaryTitle: {
    color: MindLogPalette.mutedText,
    fontSize: 16,
    marginBottom: 4,
  },
  summarySleepTime: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 10,
  },
  summaryTimePrefix: {
    fontSize: 23,
    fontWeight: '700',
  },
  summaryAverageTime: {
    fontSize: 34,
    fontWeight: '700',
    color: MindLogPalette.text,
    lineHeight: 48,
  },
  sleepDeficitSpace: {
    backgroundColor: '#f8f8f8',
    width: '100%',
    minHeight: 58,
    marginTop: 8,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  sleepDeficit: {
    color: MindLogPalette.primary,
    fontSize: 16,
  },
  metricList: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metricCard: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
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
    fontWeight: '600',
    color: MindLogPalette.text,
    marginTop: 4,
    textAlign: 'center',
  },
});
