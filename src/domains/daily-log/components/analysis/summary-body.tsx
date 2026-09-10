import { ThemedText } from '@/components/themed-text';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { LINE_CHART_LEGENDS, SLEEP_LEGEND } from '../../constants/analysis';
import MetricAverageItem, {
  styles as metricItemStyles,
} from './metric-average-item';

const recommendedSleepMinutes = 8 * 60;

function computeAverage(values: number[]) {
  if (!values || values.length === 0) return 0;
  return values.reduce((s, v) => s + v, 0) / values.length;
}

function formatAverageToOneDecimal(values: number[]) {
  return computeAverage(values).toFixed(1);
}

function getAverageTimeString(values: number[]) {
  const total = values.reduce((acc, cur) => acc + cur, 0);
  const average = total / values.length;

  const totalMinutes = Math.floor(average * 60);

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) {
    return `${minutes}분`;
  }
  if (minutes === 0) {
    return `${hours}시간`;
  }

  return `${hours}시간 ${minutes}분`;
}

function getSleepDeficit(sleep: string) {
  const match = sleep.match(/(\d+)시간\s*(\d+)분/);
  if (!match) return '권장 시간 8h와 비교해보세요.';

  const averageSleepMinutes = Number(match[1]) * 60 + Number(match[2]);
  const difference = Math.abs(recommendedSleepMinutes - averageSleepMinutes);
  const hours = Math.floor(difference / 60);
  const minutes = difference % 60;
  const formattedDifference = [
    hours > 0 ? `${hours}시간` : '',
    minutes > 0 ? `${minutes}분` : '',
  ]
    .filter(Boolean)
    .join(' ');

  if (averageSleepMinutes < recommendedSleepMinutes) {
    return `권장 시간 8h보다 ${formattedDifference} 부족해요.`;
  }
  if (averageSleepMinutes > recommendedSleepMinutes) {
    return `권장 시간 8h보다 ${formattedDifference} 많아요.`;
  }
  return '권장 시간 8h와 같아요.';
}

interface SummaryBodyProps {
  averageSleepText: string;
  sleepDurations: number[];
  metrics: Record<string, number[]>;
}
export default function SummaryBody({
  sleepDurations,
  metrics,
  averageSleepText,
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
            <ThemedText style={styles.summaryTimePrefix}>약</ThemedText>
            <ThemedText style={styles.summaryAverageTime}>
              {getAverageTimeString(sleepDurations)}
            </ThemedText>
          </View>
          <View style={styles.sleepDeficitSpace}>
            <ThemedText style={styles.sleepDeficit}>
              {getSleepDeficit(averageSleepText)}
            </ThemedText>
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
                  size: el.icon.size,
                  name: el.icon.name,
                }}
                backgroundColor={el.icon.background}
                label={el.label.replace('\n', ' ')}
                average={formatAverageToOneDecimal(metrics[el.key])}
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
    backgroundColor: '#F0EEFF',
  },
  summaryTextGroup: {
    flex: 1,
    alignItems: 'flex-start',
  },
  summaryTitle: {
    color: '#5B6670',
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
    color: '#121826',
    lineHeight: 48,
  },
  sleepDeficitSpace: {
    backgroundColor: '#f6f7f8ed',
    width: '100%',
    height: 58,
    marginTop: 8,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  sleepDeficit: {
    color: '#0A7EA4',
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
    color: '#5B6670',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 12,
  },
  metricLargeValue: {
    fontSize: 23,
    fontWeight: '600',
    color: '#121826',
    marginTop: 4,
    textAlign: 'center',
  },
});
