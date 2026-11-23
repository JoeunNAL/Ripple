import { DELTA_X } from '@/domains/daily-log/constants/analysis';
import { MindLogPalette } from '@/constants/theme';
import type { SleepPatternBarChartProps } from '@/domains/daily-log/types/analysis';
import { Fragment, useRef } from 'react';
import { BarChart } from 'react-native-chart-kit/v2';
import { Line, Rect } from 'react-native-svg';

const BAR_CHART_Y_TICK_COUNT = 7;
const RECOMMENDED_SLEEP_TICK_INDEX = 3;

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
      // TODO: 타입 수정
      data={data as unknown as Record<string, unknown>[]}
      xKey="day"
      yKey="sleep"
      width={width}
      height={170}
      barRadius={50}
      showHorizontalGridLines={false}
      // showValuesOnTopOfBars
      yDomain={{ min: 0, max: 12 }}
      yTickCount={BAR_CHART_Y_TICK_COUNT}
      formatYLabel={value => `${value}h`}
      renderBar={barProps => {
        // 권장수면시간 라인 x 좌표 설정
        if (barProps.bar.dataIndex === 0) {
          sleepGuidelineXPoints.current.start = barProps.bar.x - DELTA_X;
        } else if (barProps.bar.dataIndex === data.length - 1) {
          sleepGuidelineXPoints.current.end =
            barProps.bar.x + barProps.bar.width + DELTA_X;
        }

        // 권장수면시간 라인 y 좌표 설정
        const bottomY = barProps.bar.y + barProps.bar.height;
        const unitHeight = bottomY / BAR_CHART_Y_TICK_COUNT;

        return (
          <Fragment>
            {/* 권장 수면시간 가이드라인 */}
            {barProps.bar.dataIndex === data.length - 1 && (
              <Line
                x1={sleepGuidelineXPoints.current.start}
                x2={sleepGuidelineXPoints.current.end}
                y1={
                  bottomY -
                  (BAR_CHART_Y_TICK_COUNT - RECOMMENDED_SLEEP_TICK_INDEX) *
                    unitHeight
                }
                y2={
                  bottomY -
                  (BAR_CHART_Y_TICK_COUNT - RECOMMENDED_SLEEP_TICK_INDEX) *
                    unitHeight
                }
                stroke={MindLogPalette.border}
              />
            )}
            <Rect
              x={barProps.bar.x}
              y={barProps.bar.y}
              width={barProps.bar.width}
              height={barProps.bar.height}
              rx={barProps.radius}
              fill={MindLogPalette.primarySoft}
            />
          </Fragment>
        );
      }}
    />
  );
}
