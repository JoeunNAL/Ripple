import { ThemedText } from '@/components/themed-text';
import { MindLogPalette } from '@/constants/theme';
import type { AnalysisMonthlyRecord } from '@/domains/daily-log/constants/chart-sample';
import dayjs from 'dayjs';
import { StyleSheet, View } from 'react-native';

interface MonthlyRecordStatusProps {
  records: AnalysisMonthlyRecord[];
}

export default function MonthlyRecordStatus({
  records,
}: MonthlyRecordStatusProps) {
  return (
    <View style={styles.section}>
      <ThemedText style={styles.title}>월별 달성 현황</ThemedText>
      <View style={styles.list}>
        {records.map(record => (
          <View key={record.year_month} style={styles.item}>
            <ThemedText style={styles.text}>
              {dayjs(`${record.year_month}-01`).format('YYYY년 M월')}
            </ThemedText>
            <ThemedText style={styles.text}>
              {record.recorded_days}일 / {record.total_days}일
            </ThemedText>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: 23,
    marginBottom: 12,
  },
  title: {
    color: MindLogPalette.mutedText,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
  },
  list: {
    flexDirection: 'column',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: MindLogPalette.border,
    paddingVertical: 4,
  },
  text: {
    color: MindLogPalette.mutedText,
    fontSize: 13,
    fontWeight: '400',
  },
});
