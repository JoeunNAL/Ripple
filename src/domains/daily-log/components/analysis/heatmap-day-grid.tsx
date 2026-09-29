import HeatmapDayCard from '@/domains/daily-log/components/analysis/heatmap-day-card';
import type { AnalysisHeatmapItem } from '@/domains/daily-log/constants/chart-sample';
import { StyleSheet, View } from 'react-native';

interface HeatmapDayGridProps {
  items: AnalysisHeatmapItem[];
  totalActiveMetrics: number;
  heatColors: string[];
  onEdit: (date: string) => void;
}

export default function HeatmapDayGrid({
  items,
  totalActiveMetrics,
  heatColors, // 6가지 색상[0~19%, 20~39%, 40~59%, 60~79%, 80~99%, 100%]
  onEdit,
}: HeatmapDayGridProps) {
  return (
    <View style={styles.heatmapGridWide}>
      {items.map((el, index) => {
        const percentage = totalActiveMetrics
          ? Math.min(
              100,
              Math.max(
                0,
                Math.round((el.recorded_count / totalActiveMetrics) * 100),
              ),
            )
          : 0;
        const colorIndex =
          percentage === 100
            ? heatColors.length - 1
            : Math.min(Math.floor(percentage / 20), heatColors.length - 2);

        // console.log(`${index + 1}번째 색, ${el.recorded_count}`);
        return (
          <HeatmapDayCard
            key={index}
            date={el.date}
            dayOfWeek={el.day_of_week}
            percentage={percentage}
            heatColor={heatColors[colorIndex]}
            onEdit={onEdit}
            // count={el.recorded_count}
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
