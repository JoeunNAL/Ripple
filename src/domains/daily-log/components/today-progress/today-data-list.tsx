import { ThemedText } from '@/components/themed-text';
import { todayProgressConfig } from '@/domains/daily-log/constants/today-progress';
import type { MetricProgressState } from '@/domains/daily-log/types/today-process';
import { StyleSheet, View } from 'react-native';

interface TodayDataListProps {
  activeMetricProgress: MetricProgressState;
}

export function TodayDataList({ activeMetricProgress }: TodayDataListProps) {
  return (
    <View style={styles.statList}>
      {todayProgressConfig.map((item, index) => (
        <View
          key={item.label}
          style={[
            styles.statRow,
            index < todayProgressConfig.length - 1 && styles.statRowBorder,
          ]}
        >
          <View
            style={[
              styles.dot,
              activeMetricProgress[item.key] && styles.dotFilled,
            ]}
          />
          <View style={styles.statTextGroup}>
            <ThemedText style={styles.statName}>{item.label}</ThemedText>
            <ThemedText style={styles.statValue}>{item.value}</ThemedText>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  statList: {
    flex: 0,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    minHeight: 50,
    paddingTop: 7,
    paddingBottom: 5,
  },
  statRowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E6EDF1',
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    marginLeft: 8,
  },
  dotFilled: {
    backgroundColor: '#4B7B90',
    borderColor: '#4B7B90',
  },
  statTextGroup: {
    flex: 1,
  },
  statName: {
    fontSize: 16,
    fontWeight: '500',
  },
  statValue: {
    color: '#646f77',
    fontSize: 14,
    marginTop: 2,
  },
});
