import HeatmapDayCard from '@/domains/daily-log/components/analysis/heatmap-day-card';
import { StyleSheet, View } from 'react-native';

interface HeatmapItem {
  date: string;
  value: number;
}

interface HeatmapDayGridProps {
  items: HeatmapItem[];
  dayLabels: string[];
  heatColors: string[];
  onEdit: (date: string) => void;
}

export default function HeatmapDayGrid({
  items,
  dayLabels,
  heatColors,
  onEdit,
}: HeatmapDayGridProps) {
  return (
    <View style={styles.heatmapGridWide}>
      {items.map((el, index) => {
        return (
          <HeatmapDayCard
            key={index}
            date={el.date}
            value={el.value}
            dayLabel={dayLabels[index]}
            heatColors={heatColors}
            onEdit={onEdit}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  heatmapGridWide: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
});
