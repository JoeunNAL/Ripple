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
  PAGE_PADDING_PX,
} from '@/domains/daily-log/constants/analysis';
import { useAnalysisRecode } from '@/domains/daily-log/hooks/use-analysis-recode';
import dayjs from 'dayjs';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo } from 'react';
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
  const { date } = useLocalSearchParams<{ date?: string }>();
  const {
    analysis,
    selectedEndDate,
    moveWeek,
    selectedLineChartKeys,
    toggleLineChartMetric,
    toggleAllLineChartMetrics,
  } = useAnalysisRecode({ endDate: date ?? dayjs().format('YYYY-MM-DD') });

  const { width } = useWindowDimensions();
  const chartWidth =
    width - PAGE_PADDING_PX * 2 - CARD_HORIZONTAL_PADDING_PX * 2;

  const formattedBarChartData = useMemo(
    () =>
      (analysis?.values.sleep ?? []).map((sleep, index) => ({
        day: dayLabels[index],
        sleep: sleep ?? 0,
      })),
    [analysis?.values.sleep],
  );

  if (!analysis)
    return (
      <View style={[styles.loading, { width }]}>
        <ThemedText>로딩중</ThemedText>
      </View>
    );

  const formatDateRange = (date: string) => {
    return dayjs(date).format('M월 D일');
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
          start={formatDateRange(analysis.start_date)}
          end={formatDateRange(analysis.end_date)}
          prevButton={{
            label: '‹',
            onPress: () => moveWeek('prev'),
            disabled: false,
          }}
          nextButton={{
            label: '›',
            onPress: () => moveWeek('next'),
            disabled: dayjs(selectedEndDate).isSame(dayjs(), 'day'),
          }}
        />
      </AnalysisCard>

      <AnalysisCard>
        <AnalysisSectionHeader
          title={'최근 7일 평균'}
          description={'나의 수면 시간과 항목 사이의 연관성을 확인해보세요.'}
        />
        <SummaryBody
          sleepDurations={analysis.values.sleep.map(value => value ?? 0)}
          averageSleepText={analysis.summary.sleep_avg}
          metrics={{
            mood: analysis.values.mood.map(value => value ?? 0),
            sleepQuality: analysis.values.sleep_quality.map(
              value => value ?? 0,
            ),
            control: analysis.values.control.map(value => value ?? 0),
            goalSatisfaction: analysis.values.goal_satisfaction.map(
              value => value ?? 0,
            ),
          }}
        />
      </AnalysisCard>

      <AnalysisCard marginBottom={16} style={styles.flowBarCard}>
        <AnalysisSectionHeader
          title={'지난 7일간의 수면 패턴'}
          description={'지난 7일간의 수면 시간 변화를 나타냅니다.'}
        />
        <View style={styles.chartArea}>
          <SleepPatternBarChart
            width={chartWidth}
            data={formattedBarChartData}
          />
        </View>
      </AnalysisCard>

      <AnalysisCard>
        <AnalysisSectionHeader
          title={'항목별 7일간의 흐름'}
          description={'수면 패턴과 함께 비교해볼 수 있는 주요 기록입니다.'}
        />
        <LineChartToggleRow
          selectedKeys={selectedLineChartKeys}
          onPressMetric={toggleLineChartMetric}
          onToggleAll={toggleAllLineChartMetrics}
        />
        <View style={styles.lineChartArea}>
          <LikertLineChart
            data={analysis.values.mood.map((_, index) => ({
              month: dayjs(analysis.start_date).add(index, 'day').format('M/D'),
              sleep: analysis.values.sleep[index] ?? 0,
              mood: analysis.values.mood[index] ?? 0,
              sleepQuality: analysis.values.sleep_quality[index] ?? 0,
              control: analysis.values.control[index] ?? 0,
              goalSatisfaction: analysis.values.goal_satisfaction[index] ?? 0,
            }))}
            width={chartWidth}
            selectedKeys={selectedLineChartKeys}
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
              {analysis.summary.record_completion_percent}%
            </ThemedText>
            <View style={styles.heatmapRatio}>
              {analysis.summary.monthly_record.map((el, idx) => {
                return (
                  <ThemedText
                    key={`${el.year_month}`}
                    style={styles.heatmapSubText}
                  >
                    {analysis.summary.monthly_record[idx]?.recorded_days ?? 0}/
                    {analysis.summary.monthly_record[idx]?.total_days ?? 0}
                  </ThemedText>
                );
              })}
            </View>
          </View>
        </View>
        <HeatmapDayGrid
          items={analysis.values.heatmap.map((value, index) => ({
            date: dayjs(analysis.start_date)
              .add(index, 'day')
              .format('YYYY-MM-DD'),
            value: value ?? 0,
          }))}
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
  loading: {
    height: 100,
    marginTop: 20,
  },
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
  heatmapRatio: {
    ...guide,
    backgroundColor: 'lime',
  },
  heatmapSubText: {
    color: '#5B6670',
    fontSize: 14,
  },
});
