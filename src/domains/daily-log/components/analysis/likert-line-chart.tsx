import { LINE_CHART_LEGENDS } from '@/domains/daily-log/constants/analysis';
import { LineChart } from 'react-native-chart-kit/v2';

interface LikertLineChartProps {
  width: number;
  data: Record<string, string | number>[];
  selectedKeys?: string[];
}

export default function LikertLineChart({
  width,
  data,
  selectedKeys = LINE_CHART_LEGENDS.map(el => el.key),
}: LikertLineChartProps) {
  const selectedConfigs = LINE_CHART_LEGENDS.filter(el =>
    selectedKeys.includes(el.key),
  );

  const legendColors = selectedConfigs.map(el => el.color.main);
  const selectedSeries = selectedConfigs.map(el => ({
    yKey: el.key,
    key: el.key,
    label: el.label,
    threshold: {
      y: 3,
      aboveColor: el.color.main,
      belowColor: el.color.sub,
    },
    dot: {
      radius: 4,
      fill: el.color.main,
      stroke: '#ffffff',
    },
    curve: 'monotone' as const,
  }));

  return (
    <LineChart
      data={data}
      xKey="month"
      series={selectedSeries}
      // debugLayout
      legend={{
        position: 'bottom',
        // wrap: true,
        labelColor: '#909eb1',
      }}
      referenceLines={[
        {
          y: 3,
          // label: '보통',
          // labelContainer: true,
          // strokeDasharray: [5, 4],
          color: '#dfe1e8',
        },
      ]}
      yDomain={{ min: 0, max: 5 }}
      theme={{
        series: legendColors,
      }}
      width={width}
      height={240}
    />
  );
}
