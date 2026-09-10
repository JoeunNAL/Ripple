import { ThemedText } from '@/components/themed-text';
import AnalysisSectionHeader from '@/domains/daily-log/components/analysis-section-header';
import AnalysisCard from '@/domains/daily-log/components/analysis/card';
import DateCarousel from '@/domains/daily-log/components/analysis/date-range/date-carousel';
import HeatmapDayGrid from '@/domains/daily-log/components/analysis/heatmap-day-grid';
import LikertLineChart from '@/domains/daily-log/components/analysis/likert-line-chart';
import LineChartToggleRow from '@/domains/daily-log/components/analysis/line-chart-toggle-row';
import SleepPatternBarChart from '@/domains/daily-log/components/analysis/sleep-pattern-bar-chart';
import SummaryBody from '@/domains/daily-log/components/analysis/summary-body';
import PageTitle from '@/domains/daily-log/components/page-title';
import {
  CARD_HORIZONTAL_PADDING_PX,
  LINE_CHART_LEGENDS,
  PAGE_PADDING_PX,
} from '@/domains/daily-log/constants/analysis';
import {
  lineChartData,
  weeklyData,
  WeekOption,
  weekOptions,
} from '@/domains/daily-log/constants/chart-sample';
import dayjs from 'dayjs';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';

const dayLabels = ['월', '화', '수', '목', '금', '토', '일'];
const heatColors = ['#E9F2F7', '#C6E4F5', '#7FB9D1', '#4B7B90', '#0A7EA4'];

export default function LogAnalysisScreen() {
  const router = useRouter();
  const [selectedWeek, setSelectedWeek] = useState<WeekOption>('이번주');
  const [selectedLineKeys, setSelectedLineKeys] = useState<string[]>(
    LINE_CHART_LEGENDS.map(el => el.key),
  );
  const current = weeklyData[selectedWeek];
  const currentIndex = weekOptions.indexOf(selectedWeek);
  const { width } = useWindowDimensions();
  const chartWidth =
    width - PAGE_PADDING_PX * 2 - CARD_HORIZONTAL_PADDING_PX * 2;

  const sleepPatternData = useMemo(
    () =>
      current.chart.sleep.map((sleep, index) => ({
        day: dayLabels[index],
        sleep,
      })),
    [current.chart.sleep],
  );

  const handleSelectWeek = (direction: 'prev' | 'next') => {
    const nextIndex =
      direction === 'prev' ? currentIndex + 1 : currentIndex - 1;

    if (nextIndex >= 0 && nextIndex < weekOptions.length) {
      setSelectedWeek(weekOptions[nextIndex]);
    }
  };

  const formatDateRange = (date: string) => {
    return dayjs(date).format('M월 D일');
  };

  const handleMetricPress = (key: string) => {
    const nextSelectedKeys = selectedLineKeys.includes(key)
      ? selectedLineKeys.filter(item => item !== key)
      : [...selectedLineKeys, key];

    setSelectedLineKeys(nextSelectedKeys);
  };

  const handleToggleAll = () => {
    setSelectedLineKeys(
      selectedLineKeys.length === LINE_CHART_LEGENDS.length
        ? []
        : LINE_CHART_LEGENDS.map(el => el.key),
    );
  };

  return (
    <ScrollView
      contentContainerStyle={styles.page}
      showsVerticalScrollIndicator={false}
    >
      <PageTitle
        title={'분석 결과'}
        subtitle={'이번 주의 수면과 감정 흐름을 한눈에 확인해보세요.'}
      />

      <AnalysisCard marginTop={20} style={styles.carouselWrapper}>
        <DateCarousel
          start={formatDateRange(current.range.start)}
          end={formatDateRange(current.range.end)}
          prevButton={{
            label: '‹',
            onPress: () => handleSelectWeek('prev'),
            disabled: currentIndex === 2,
          }}
          nextButton={{
            label: '›',
            onPress: () => handleSelectWeek('next'),
            disabled: currentIndex === 0,
          }}
        />
      </AnalysisCard>

      <AnalysisCard>
        <AnalysisSectionHeader
          title={'최근 7일 평균'}
          description={'나의 수면 시간과 항목 사이의 연관성을 확인해보세요.'}
        />
        <SummaryBody
          sleepDurations={current.chart.sleep}
          averageSleepText={current.summary.sleep}
          metrics={current.chart}
        />
      </AnalysisCard>

      <AnalysisCard marginBottom={16} style={styles.flowBarCard}>
        <AnalysisSectionHeader
          title={'지난 7일간의 수면 패턴'}
          description={'지난 7일간의 수면 시간 변화를 나타냅니다.'}
        />
        <View style={styles.chartArea}>
          <SleepPatternBarChart width={chartWidth} data={sleepPatternData} />
        </View>
      </AnalysisCard>

      <AnalysisCard>
        <AnalysisSectionHeader
          title={'항목별 7일간의 흐름'}
          description={'수면 패턴과 함께 비교해볼 수 있는 주요 기록입니다.'}
        />
        <LineChartToggleRow
          selectedKeys={selectedLineKeys}
          onPressMetric={handleMetricPress}
          onToggleAll={handleToggleAll}
        />
        <View style={styles.lineChartArea}>
          <LikertLineChart
            data={lineChartData}
            width={chartWidth}
            selectedKeys={selectedLineKeys}
          />
        </View>
      </AnalysisCard>

      <AnalysisCard marginBottom={32}>
        <View style={styles.heatmapHeaderRow}>
          <View style={styles.heatmapHeaderLeft}>
            <AnalysisSectionHeader
              title={'기록 현황'}
              description={'이번달의 입력 상태를 확인해보세요.'}
              marginBottom={0}
            />
          </View>
          <View style={styles.heatmapHeaderRight}>
            <ThemedText type="subtitle" style={styles.heatmapPercent}>
              {current.summary.goalPercent}
            </ThemedText>
            <ThemedText style={styles.heatmapSubText}>20/30</ThemedText>
          </View>
        </View>
        <HeatmapDayGrid
          items={current.heatmap}
          dayLabels={dayLabels}
          heatColors={heatColors}
          onEdit={date => router.push(`/recode/${date}/edit`)}
        />
      </AnalysisCard>
    </ScrollView>
  );
}

const guide = {
  outline: 'solid',
  // outlineWidth: 0.5,
};

const styles = StyleSheet.create({
  page: {
    flexGrow: 1,
    padding: PAGE_PADDING_PX,
    backgroundColor: '#F8FBFD',
  },
  carouselWrapper: {
    paddingTop: 10,
    paddingBottom: 10,
  },
  flowBarCard: {
    padding: CARD_HORIZONTAL_PADDING_PX,
  },
  chartArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    minHeight: 170,
  },

  lineChartArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    minHeight: 170,
    backgroundColor: 'white',
  },

  heatmapHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  heatmapHeaderLeft: {
    flexGrow: 1,
    ...guide,
  },
  heatmapHeaderRight: {
    alignItems: 'flex-end',
    ...guide,
  },
  heatmapPercent: {
    fontSize: 22,
    fontWeight: '700',
    color: '#121826',
  },
  heatmapSubText: {
    color: '#5B6670',
    fontSize: 14,
  },
});
