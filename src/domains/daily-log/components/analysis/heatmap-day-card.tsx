import { ThemedText } from '@/components/themed-text';
import { MindLogPalette } from '@/constants/theme';
import { MaterialIcons } from '@expo/vector-icons';
import dayjs from 'dayjs';
import { Pressable, StyleSheet, View } from 'react-native';

export interface HeatmapDayCardProps {
  date: string;
  dayOfWeek: string;
  percentage: number;
  heatColor: string;
  onEdit: (date: string) => void;
  // count: number;
}

export default function HeatmapDayCard({
  date,
  dayOfWeek,
  // count,
  percentage,
  heatColor,
  onEdit,
}: HeatmapDayCardProps) {
  return (
    <View style={styles.heatmapCellWrap}>
      <View style={[styles.heatCell, { backgroundColor: heatColor }]} />
      <ThemedText style={styles.heatmapCellPercentText}>
        {percentage}%
      </ThemedText>
      {/* <ThemedText style={styles.heatmapCellPercentText}>{count}</ThemedText> */}
      <View style={styles.dateInfo}>
        <ThemedText style={styles.dayLabelTextInDate}>{dayOfWeek}</ThemedText>
        <ThemedText style={styles.dayButtonDate}>
          {dayjs(date).format('M/D')}
        </ThemedText>
      </View>
      <Pressable style={styles.dayEditButton} onPress={() => onEdit(date)}>
        <ThemedText style={styles.dayButtonEdit}>수정</ThemedText>
        <MaterialIcons name="edit" size={12} color={MindLogPalette.primary} />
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
    color: MindLogPalette.mutedText,
    fontSize: 14,
    fontWeight: '400',
  },
  dateInfo: {
    alignItems: 'center',
    marginBottom: 8,
  },
  dayLabelTextInDate: {
    color: MindLogPalette.mutedText,
    fontSize: 14,
    fontWeight: '600',
  },
  dayButtonDate: {
    color: MindLogPalette.mutedText,
    fontSize: 13,
    fontWeight: '700',
  },
  dayEditButton: {
    paddingTop: 8,
    paddingBottom: 12,
    paddingHorizontal: 8,
    borderRadius: 10,
    backgroundColor: MindLogPalette.primaryPale,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
  },
  dayButtonEdit: {
    color: MindLogPalette.primary,
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
});
