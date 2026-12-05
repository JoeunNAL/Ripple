import LoadingScreen from '@/components/loading-screen';
import { ThemedText } from '@/components/themed-text';
import { MindLogPalette } from '@/constants/theme';
import AnalysisSectionHeader from '@/domains/daily-log/components/analysis-section-header';
import AnalysisCard from '@/domains/daily-log/components/analysis/card';
import DateCarousel from '@/domains/daily-log/components/analysis/date-range/date-carousel';
import HeatmapDayGrid from '@/domains/daily-log/components/analysis/heatmap-day-grid';
import LikertLineChart from '@/domains/daily-log/components/analysis/likert-line-chart';
import LineChartToggleRow from '@/domains/daily-log/components/analysis/line-chart-toggle-row';
import MonthlyRecordStatus from '@/domains/daily-log/components/analysis/monthly-record-status';
import SleepPatternBarChart from '@/domains/daily-log/components/analysis/sleep-pattern-bar-chart';
import SummaryBody from '@/domains/daily-log/components/analysis/summary-body';
import {
  CARD_HORIZONTAL_PADDING_PX,
  PAGE_PADDING_PX,
} from '@/domains/daily-log/constants/analysis';
import { DB_LOG_DATE_FORMAT } from '@/domains/daily-log/constants/form';
import { useAnalysisRecode } from '@/domains/daily-log/hooks/use-analysis-recode';
import { getKoreanDayOfWeek, getWeeklyStartDate } from '@/utils/date';
import dayjs from 'dayjs';
import 'dayjs/locale/ko';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo } from 'react';
import {
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';

dayjs.locale('ko'); // 요일 한국어 설정

const heatColors = [
  MindLogPalette.primaryPale,
  MindLogPalette.ringTrack,
  MindLogPalette.primarySoft,
  MindLogPalette.primaryMedium,
  MindLogPalette.primaryStrong,
  MindLogPalette.primary,
];

export default function LogAnalysisScreen() {
  const router = useRouter();
  const { date } = useLocalSearchParams<{ date?: string }>();
  const {
    analysis,
    isAnalysisLoading,
    selectedEndDate,
    moveWeek,
    selectedLineChartKeys,
    toggleLineChartMetric,
    toggleAllLineChartMetrics,
  } = useAnalysisRecode({
    endDate: date ?? dayjs().format(DB_LOG_DATE_FORMAT),
  });

  const { width } = useWindowDimensions();
  const chartWidth =
    width - PAGE_PADDING_PX * 2 - CARD_HORIZONTAL_PADDING_PX * 2;

  const formattedBarChartData = useMemo(
    () =>
      (analysis?.chart.sleep ?? []).map((sleep, index) => ({
        day: getKoreanDayOfWeek(
          getWeeklyStartDate(selectedEndDate, DB_LOG_DATE_FORMAT),
          index,
        ),
        sleep: sleep === null ? 0 : Math.round((sleep / 60) * 10) / 10, // 소수점 1자리까지 표기
      })),
    [analysis?.chart.sleep, selectedEndDate],
  );

  const formatDateRange = (date: string) => {
    return dayjs(date).format('M월 D일');
  };

  return (
    <View style={styles.container}>
      <View style={styles.stickyDateArea}>
        <AnalysisCard marginBottom={3} style={styles.carouselWrapper}>
          <DateCarousel
            start={formatDateRange(
              analysis?.start_date ??
                getWeeklyStartDate(selectedEndDate, DB_LOG_DATE_FORMAT),
            )}
            end={formatDateRange(analysis?.end_date ?? selectedEndDate)}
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
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.page}
        showsVerticalScrollIndicator={false}
      >
        {/* <PageTitle
          title={'분석 결과'}
          subtitle={'이번 주의 수면과 감정 흐름을 한눈에 확인해보세요.'}
        /> */}

        <AnalysisCard>
          <AnalysisSectionHeader
            title={'최근 7일 평균'}
            description={'나의 수면 시간과 항목 사이의 연관성을 확인해보세요.'}
          />
          <SummaryBody
            averageSleep={analysis?.summary.sleep_avg ?? null}
            metrics={{
              mood: analysis?.summary.metrics_avg.mood ?? null,
              sleepQuality: analysis?.summary.metrics_avg.sleep_quality ?? null,
              control: analysis?.summary.metrics_avg.control ?? null,
              goalSatisfaction:
                analysis?.summary.metrics_avg.goal_satisfaction ?? null,
            }}
          />
        </AnalysisCard>

        <AnalysisCard marginBottom={16} style={styles.flowBarCard}>
          <AnalysisSectionHeader
            title={'지난 7일간의 수면 패턴'}
            description={'지난 7일간의 수면 시간 변화를 나타냅니다.'}
          />
          <View style={styles.chartArea}>
            {analysis && (
              <SleepPatternBarChart
                width={chartWidth}
                data={formattedBarChartData}
              />
            )}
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
            {analysis && (
              <LikertLineChart
                data={analysis.chart.mood.map((_, index) => ({
                  month: getKoreanDayOfWeek(analysis.start_date, index),
                  sleep: analysis.chart.sleep[index] ?? 0,
                  mood: analysis.chart.mood[index] ?? 0,
                  sleepQuality: analysis.chart.sleep_quality[index] ?? 0,
                  control: analysis.chart.control[index] ?? 0,
                  goalSatisfaction:
                    analysis.chart.goal_satisfaction[index] ?? 0,
                }))}
                width={chartWidth}
                selectedKeys={selectedLineChartKeys}
              />
            )}
          </View>
        </AnalysisCard>

        <AnalysisCard marginBottom={16} style={styles.heatmapCard}>
          <View style={styles.heatmapHeader}>
            <AnalysisSectionHeader
              title={'기록 현황'}
              description={`기록을 둘러보며 마음 상태를 점검해 보세요.`}
              marginBottom={0}
            />
            <ThemedText type="subtitle" style={styles.heatmapPercent}>
              {analysis ? `${analysis.summary.record_completion_percent}` : ''}%
            </ThemedText>
          </View>
          <HeatmapDayGrid
            items={analysis?.heatmap ?? []}
            totalActiveMetrics={analysis?.total_active_metrics ?? 0}
            heatColors={heatColors}
            onEdit={date => router.push(`/recode/${date}/edit`)}
          />
          <MonthlyRecordStatus
            records={analysis?.summary.monthly_record ?? []}
          />
        </AnalysisCard>
        <ThemedText style={styles.disclaimer}>
          {`본 화면의 분석 결과는 의료적 진단이나 치료를 목적으로 하지 않으며, \n개인 기록 확인용으로만 제공됩니다.
        `}</ThemedText>
      </ScrollView>

      {/* 응답 실패시 Dimmed 처리 */}
      {isAnalysisLoading && <LoadingScreen overlay />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: MindLogPalette.pageBackground,
  },
  stickyDateArea: {
    paddingHorizontal: PAGE_PADDING_PX,
    paddingTop: PAGE_PADDING_PX,
    backgroundColor: MindLogPalette.pageBackground,
    zIndex: 1,
    elevation: 1,
  },
  scrollView: {
    flex: 1,
    backgroundColor: MindLogPalette.pageBackground,
  },
  loading: {
    height: 100,
    marginTop: 20,
  },
  page: {
    flexGrow: 1,
    paddingHorizontal: PAGE_PADDING_PX,
    paddingBottom: PAGE_PADDING_PX,
    paddingTop: 16,
    padding: PAGE_PADDING_PX,

    backgroundColor: MindLogPalette.pageBackground,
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
  heatmapCard: {
    paddingTop: 22,
    paddingBottom: 18,
  },
  heatmapHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  heatmapPercent: {
    fontSize: 26,
    fontWeight: '700',
    color: MindLogPalette.primary,
    marginTop: 1,
  },
  disclaimer: {
    marginTop: 4,
    fontSize: 12,
    textAlign: 'center',
    color: MindLogPalette.mutedText,
  },
});
