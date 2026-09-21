import { ThemedText } from '@/components/themed-text';
import { MaterialIcons } from '@expo/vector-icons';
import dayjs from 'dayjs';
import { Pressable, StyleSheet, View } from 'react-native';

export interface HeatmapDayCardProps {
  date: string;
  value: number;
  dayLabel: string;
  heatColors: string[];
  onEdit: (date: string) => void;
}

export default function HeatmapDayCard({
  date,
  value,
  dayLabel,
  heatColors,
  onEdit,
}: HeatmapDayCardProps) {
  const calculateScorePercentage = (value: number) => {
    const activeMetricCount = 5;

    return `${Math.round((value / activeMetricCount) * 100)}%`;
  };

  return (
    <View style={styles.heatmapCellWrap}>
      <View
        style={[
          styles.heatCell,
          { backgroundColor: heatColors[Math.max(0, value - 1)] },
        ]}
      />
      <ThemedText style={styles.heatmapCellPercentText}>
        {calculateScorePercentage(value)}
      </ThemedText>
      <View style={styles.dateInfo}>
        <ThemedText style={styles.dayLabelTextInDate}>{dayLabel}</ThemedText>
        <ThemedText style={styles.dayButtonDate}>
          {dayjs(date).format('M/D')}
        </ThemedText>
      </View>
      <Pressable style={styles.dayEditButton} onPress={() => onEdit(date)}>
        <ThemedText style={styles.dayButtonEdit}>수정</ThemedText>
        <MaterialIcons name="edit" size={12} color="#0A7EA4" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  heatmapCellWrap: {
    flex: 1,
    alignItems: 'center',
  },
  heatCell: {
    width: '90%',
    aspectRatio: 1,
    borderRadius: 6,
  },
  heatmapCellPercentText: {
    marginTop: 8,
    marginBottom: 8,
    color: '#A8B3BD',
    fontSize: 14,
    fontWeight: '400',
  },
  dateInfo: {
    alignItems: 'center',
    marginBottom: 8,
  },
  dayLabelTextInDate: {
    color: '#5B6670',
    fontSize: 14,
    fontWeight: '600',
  },
  dayButtonDate: {
    color: '#5B6670',
    fontSize: 13,
    fontWeight: '700',
  },
  dayEditButton: {
    paddingTop: 8,
    paddingBottom: 12,
    paddingHorizontal: 8,
    borderRadius: 10,
    backgroundColor: '#F4FBFF',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
  },
  dayButtonEdit: {
    color: '#0A7EA4',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
});
