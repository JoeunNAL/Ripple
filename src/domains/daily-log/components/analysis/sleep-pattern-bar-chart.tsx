import { DELTA_X } from '@/domains/daily-log/constants/analysis';
import { Fragment, useRef } from 'react';
import { BarChart } from 'react-native-chart-kit/v2';
import { Line, Rect } from 'react-native-svg';

export interface SleepPatternBarDatum {
  day: string;
  sleep: number;
}

interface SleepPatternBarChartProps {
  width: number;
  data: SleepPatternBarDatum[];
}

export default function SleepPatternBarChart({
  width,
  data,
}: SleepPatternBarChartProps) {
  const sleepGuidelineXPoints = useRef<{ [key: string]: number | undefined }>({
    start: undefined,
    end: undefined,
  });

  return (
    <BarChart
      data={data as unknown as Record<string, unknown>[]}
      xKey="day"
      yKey="sleep"
      width={width}
      height={170}
      barRadius={50}
      showHorizontalGridLines={false}
      yDomain={{ min: 0, max: 10 }}
      formatYLabel={value => `${value}h`}
      renderBar={barProps => {
        if (barProps.bar.dataIndex === 0) {
          sleepGuidelineXPoints.current.start = barProps.bar.x - DELTA_X;
        } else if (barProps.bar.dataIndex === data.length - 1) {
          sleepGuidelineXPoints.current.end =
            barProps.bar.x + barProps.bar.width + DELTA_X;
        }

        const sleepValue = barProps.bar.value;
        const barHeight = barProps.bar.height;
        const perUnitHeight = sleepValue > 0 ? barHeight / sleepValue : 0;
        const bottomY = barProps.bar.y + barHeight;

        return (
          <Fragment>
            {/* 권장 수면시간 가이드라인 */}
            {barProps.bar.dataIndex === data.length - 1 && (
              <Line
                x1={sleepGuidelineXPoints.current.start}
                x2={sleepGuidelineXPoints.current.end}
                y1={bottomY - 8 * perUnitHeight}
                y2={bottomY - 8 * perUnitHeight}
                stroke={'#dfe1e8'}
              />
            )}
            <Rect
              x={barProps.bar.x}
              y={barProps.bar.y}
              width={barProps.bar.width}
              height={barProps.bar.height}
              rx={barProps.radius}
              fill={'#DDDEFF'}
            />
          </Fragment>
        );
      }}
    />
  );
}
