import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { lineChartData } from '@/domains/daily-log/constants/chart';
import { MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Fragment, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { BarChart, LineChart } from 'react-native-chart-kit/v2';
import { Line, Rect } from 'react-native-svg';

import AnalysisSectionHeader from '@/domains/daily-log/components/analysis-section-header';

const weekOptions = ['이번주', '지난주', '2주 전'] as const;

type WeekOption = (typeof weekOptions)[number];

const weeklyData: Record<
  WeekOption,
  {
    range: string;
    summary: {
      sleep: string;
      moodDiff: string;
      qualityDiff: string;
      controlDiff: string;
      goalDiff: string;
      goalPercent: string;
    };
    chart: {
      sleep: number[];
      mood: number[];
      quality: number[];
      control: number[];
    };
    dates: string[];
    entryIds: string[];
    heatmap: number[];
  }
> = {
  이번주: {
    range: '4월 28일 ~ 5월 4일',
    summary: {
      sleep: '7시간 24분',
      moodDiff: '+0.76',
      qualityDiff: '+0.72',
      controlDiff: '+0.48',
      goalDiff: '+0.35',
      goalPercent: '66%',
    },
    chart: {
      sleep: [7.3, 8.1, 6.5, 7.8, 8.2, 6.9, 7.4],
      mood: [2, 5, 1, 5, 3, 2, 4],
      quality: [1, 5, 2, 5, 3, 1, 4],
      control: [2, 4, 1, 5, 3, 2, 5],
    },
    // dates: ['12/30', '12/30', '12/30', '12/30', '12/30', '12/30', '12/30'],
    dates: ['4/28', '4/29', '4/30', '5/1', '5/2', '5/3', '5/4'],
    entryIds: ['1', '2', '3', '4', '5', '6', '7'],
    heatmap: [2, 3, 4, 1, 4, 3, 2],
  },
  지난주: {
    range: '4월 21일 ~ 4월 27일',
    summary: {
      sleep: '7시간 00분',
      moodDiff: '+0.62',
      qualityDiff: '+0.60',
      controlDiff: '+0.42',
      goalDiff: '+0.30',
      goalPercent: '58%',
    },
    chart: {
      sleep: [6.8, 7.0, 7.3, 6.9, 7.1, 6.7, 7.0],
      mood: [1, 5, 2, 3, 5, 1, 4],
      quality: [1, 4, 2, 3, 5, 1, 4],
      control: [1, 3, 2, 4, 5, 2, 4],
    },
    dates: ['4/21', '4/22', '4/23', '4/24', '4/25', '4/26', '4/27'],
    entryIds: ['8', '9', '10', '11', '12', '13', '14'],
    heatmap: [1, 2, 2, 1, 3, 2, 2],
  },
  '2주 전': {
    range: '4월 14일 ~ 4월 20일',
    summary: {
      sleep: '6시간 45분',
      moodDiff: '+0.42',
      qualityDiff: '+0.38',
      controlDiff: '+0.28',
      goalDiff: '+0.15',
      goalPercent: '51%',
    },
    chart: {
      sleep: [6.5, 6.6, 6.8, 6.4, 6.7, 6.5, 6.7],
      mood: [1, 4, 2, 1, 5, 2, 3],
      quality: [1, 3, 2, 1, 5, 2, 3],
      control: [1, 2, 1, 2, 5, 2, 4],
    },
    dates: ['4/14', '4/15', '4/16', '4/17', '4/18', '4/19', '4/20'],
    entryIds: ['15', '16', '17', '18', '19', '20', '21'],
    heatmap: [1, 1, 2, 5, 2, 1, 2],
  },
};

const dayLabels = ['월', '화', '수', '목', '금', '토', '일'];
const heatColors = ['#E9F2F7', '#C6E4F5', '#7FB9D1', '#4B7B90', '#0A7EA4'];
const recommendedSleepMinutes = 8 * 60;

const deltaX = 6; // 막대 그래프 권장 수면시간 라인 이동 값
const basicPadding = 20;
const cardPadding = 18;

export const lineColorConfigs = {
  mood: {
    main: '#ffd903',
    sub: '#fafd61',
  },
  sleepQuality: {
    main: '#54C2B8',
    sub: '#b7f2ed',
  },
  control: {
    main: '#404cbb',
    sub: '#c6c9e6',
  },
  goalSatisfaction: {
    main: '#e88a0f',
    sub: '#ffddaf',
  },
} as const;

// 라인차트 리젠드 순서
export const LINE_LEGEND_COLOR_KEYS = [
  'mood',
  'sleepQuality',
  'control',
  'goalSatisfaction',
] as const;

export const mainLineColors = LINE_LEGEND_COLOR_KEYS.map(
  key => lineColorConfigs[key].main,
);

function renderBarHeight(value: number, max: number) {
  return Math.max(24, (value / max) * 100);
}

function renderMetricDotPosition(value: number, max: number) {
  return Math.max(5, (value / max) * 100);
  // return Math.max(5, (value / max) * 100) - 8;
}

function computeAverage(values: number[]) {
  if (!values || values.length === 0) return 0;
  return values.reduce((s, v) => s + v, 0) / values.length;
}

function formatAverageToOneDecimal(values: number[]) {
  return computeAverage(values).toFixed(1);
}

function formatAsPercentFromFiveScale(values: number[]) {
  const avg = computeAverage(values);
  return `${Math.round((avg / 5) * 100)}%`;
}

function formatSleepDifference(sleep: string) {
  const match = sleep.match(/(\d+)시간\s*(\d+)분/);
  if (!match) return '권장 시간 8h와 비교해보세요.';

  const averageSleepMinutes = Number(match[1]) * 60 + Number(match[2]);
  const difference = Math.abs(recommendedSleepMinutes - averageSleepMinutes);
  const hours = Math.floor(difference / 60);
  const minutes = difference % 60;
  const formattedDifference = [
    hours > 0 ? `${hours}시간` : '',
    minutes > 0 ? `${minutes}분` : '',
  ]
    .filter(Boolean)
    .join(' ');

  if (averageSleepMinutes < recommendedSleepMinutes) {
    return `권장 시간 8h보다 ${formattedDifference} 부족해요.`;
  }
  if (averageSleepMinutes > recommendedSleepMinutes) {
    return `권장 시간 8h보다 ${formattedDifference} 많아요.`;
  }
  return '권장 시간 8h와 같아요.';
}

export default function LogAnalysisScreen() {
  const router = useRouter();
  const [selectedWeek, setSelectedWeek] = useState<WeekOption>('이번주');
  const current = weeklyData[selectedWeek];
  const currentIndex = weekOptions.indexOf(selectedWeek);
  const { width } = useWindowDimensions();
  const sleepGuidelineXPoints = useRef<{ [key: string]: number | undefined }>({
    start: undefined,
    end: undefined,
  });
  const chartWidth = width - basicPadding * 2 - cardPadding * 2;

  const handleSelectWeek = (direction: 'prev' | 'next') => {
    const nextIndex =
      direction === 'prev' ? currentIndex + 1 : currentIndex - 1;

    if (nextIndex >= 0 && nextIndex < weekOptions.length) {
      setSelectedWeek(weekOptions[nextIndex]);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.page}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.topBar}>
        <ThemedText type="title" style={styles.pageTitle}>
          분석 결과
        </ThemedText>
      </View>

      <ThemedView style={styles.dateCard}>
        <Pressable
          style={[
            styles.navButton,
            currentIndex === 2 && styles.disabledButton,
          ]}
          onPress={() => handleSelectWeek('prev')}
          disabled={currentIndex === 2}
        >
          <ThemedText
            style={[
              styles.navButtonText,
              currentIndex === 2 && styles.disabledText,
            ]}
          >
            ‹
          </ThemedText>
        </Pressable>
        <ThemedText style={styles.dateRangeText}>{current.range}</ThemedText>
        <Pressable
          style={[
            styles.navButton,
            currentIndex === 0 && styles.disabledButton,
          ]}
          onPress={() => handleSelectWeek('next')}
          disabled={currentIndex === 0}
        >
          <ThemedText
            style={[
              styles.navButtonText,
              currentIndex === 0 && styles.disabledText,
            ]}
          >
            ›
          </ThemedText>
        </Pressable>
      </ThemedView>

      <ThemedView style={styles.summaryCard}>
        <AnalysisSectionHeader
          title={'최근 7일 평균'}
          description="나의 수면 시간과 항목 사이의 연관성을 확인해보세요."
        />
        <View style={styles.summaryTop}>
          <View style={[styles.summaryIcon, styles.sleepSummaryIcon]}>
            <MaterialCommunityIcons
              name="moon-waning-crescent"
              size={28}
              color="#6A5ACD"
            />
          </View>
          <View style={styles.summaryTextGroup}>
            <ThemedText style={styles.summaryTitle}>평균 수면시간</ThemedText>
            <ThemedText style={styles.summaryLargeValue}>
              {current.summary.sleep}
            </ThemedText>
            <ThemedText style={styles.summarySubText}>
              {formatSleepDifference(current.summary.sleep)}
            </ThemedText>
          </View>
        </View>

        <View style={styles.metricGrid}>
          <View style={styles.metricCard}>
            <View style={[styles.metricIcon, styles.moodMetricIcon]}>
              <MaterialCommunityIcons
                name="emoticon-happy-outline"
                size={25}
                color="#4D8C45"
              />
            </View>
            <ThemedText style={styles.metricName}>기분</ThemedText>
            <ThemedText style={styles.metricLargeValue}>
              {formatAverageToOneDecimal(current.chart.mood)}
              <ThemedText style={styles.metricScaleSuffix}>/5</ThemedText>
            </ThemedText>
          </View>

          <View style={styles.metricCard}>
            <View style={[styles.metricIcon, styles.qualityMetricIcon]}>
              <MaterialCommunityIcons
                name="bed-outline"
                size={25}
                color="#3D91B8"
              />
            </View>
            <ThemedText style={styles.metricName}>수면의 질</ThemedText>
            <ThemedText style={styles.metricLargeValue}>
              {formatAverageToOneDecimal(current.chart.quality)}
              <ThemedText style={styles.metricScaleSuffix}>/5</ThemedText>
            </ThemedText>
          </View>

          <View style={styles.metricCard}>
            <View style={[styles.metricIcon, styles.controlMetricIcon]}>
              <MaterialCommunityIcons
                name="tune-variant"
                size={24}
                color="#D27C21"
              />
            </View>
            <ThemedText style={styles.metricName}>통제감</ThemedText>
            <ThemedText style={styles.metricLargeValue}>
              {formatAsPercentFromFiveScale(current.chart.control)}
            </ThemedText>
          </View>

          <View style={styles.metricCard}>
            <View style={[styles.metricIcon, styles.goalMetricIcon]}>
              <MaterialCommunityIcons
                name="bullseye-arrow"
                size={25}
                color="#D88718"
              />
            </View>
            <ThemedText style={styles.metricName}>{`수행 만족도`}</ThemedText>
            <ThemedText style={styles.metricLargeValue}>
              {current.summary.goalPercent}
            </ThemedText>
          </View>
        </View>
      </ThemedView>

      <ThemedView style={styles.flowBarCard}>
        <View style={styles.cardHeaderWithButton}>
          <View>
            <ThemedText type="subtitle" style={styles.cardTitle}>
              수면시간의 흐름
            </ThemedText>
            <ThemedText style={styles.cardDescription}>
              수면시간과 메트릭을 함께 보여줍니다.
            </ThemedText>
          </View>
        </View>
        <View style={styles.chartArea}>
          <BarChart
            data={lineChartData}
            xKey="month"
            yKey="sleep"
            width={chartWidth}
            height={170}
            barRadius={50}
            showHorizontalGridLines={false}
            yDomain={{ min: 0, max: 10 }}
            formatYLabel={value => `${value}h`}
            renderBar={barProps => {
              // 권장수면시간 가이드 x좌표 저장
              if (barProps.bar.dataIndex === 0) {
                sleepGuidelineXPoints.current.start = barProps.bar.x - deltaX;
              } else if (barProps.bar.dataIndex === lineChartData.length - 1) {
                sleepGuidelineXPoints.current.end =
                  barProps.bar.x + barProps.bar.width + deltaX;
              }

              const sleepValue = barProps.bar.value;
              const barHeight = barProps.bar.height;
              const perUnitHeight = sleepValue > 0 ? barHeight / sleepValue : 0;
              const bottomY = barProps.bar.y + barHeight;

              return (
                <Fragment>
                  {/* 권장 수면시간 라인 */}
                  {barProps.bar.dataIndex === lineChartData.length - 1 && (
                    <Line
                      x1={sleepGuidelineXPoints.current.start}
                      x2={sleepGuidelineXPoints.current.end}
                      y1={bottomY - 8 * perUnitHeight}
                      y2={bottomY - 8 * perUnitHeight}
                      stroke={'#dfe1e8'}
                      // strokeDasharray="5 4"
                    />
                  )}

                  <Rect
                    x={barProps.bar.x}
                    y={barProps.bar.y}
                    width={barProps.bar.width}
                    height={barProps.bar.height}
                    rx={barProps.radius}
                    // fill={barProps.fill}
                    fill={'#DDDEFF'}
                  />
                </Fragment>
              );
            }}
          />
        </View>
      </ThemedView>

      <ThemedView style={styles.flowLineCard}>
        <View style={styles.cardHeaderWithButton}>
          <View>
            <ThemedText type="subtitle" style={styles.cardTitle}>
              7일간의 흐름
            </ThemedText>
            <ThemedText style={styles.cardDescription}>
              수면시간과 메트릭을 함께 보여줍니다.
            </ThemedText>
          </View>
        </View>
        <View style={styles.legendBoxRow}>
          <View style={styles.legendBox}>
            <ThemedText style={styles.legendBoxText}>기분</ThemedText>
          </View>
          <View style={styles.legendBox}>
            <ThemedText style={styles.legendBoxText}>수면의 질</ThemedText>
          </View>
          <View style={styles.legendBox}>
            <ThemedText style={styles.legendBoxText}>통제감</ThemedText>
          </View>
          <View style={styles.legendBox}>
            <ThemedText style={styles.legendBoxText}>
              {'수행 \n만족도'}
            </ThemedText>
          </View>
        </View>
        <View style={styles.lineChartArea}>
          <LineChart
            data={lineChartData}
            xKey="month"
            series={[
              {
                yKey: LINE_LEGEND_COLOR_KEYS[0],
                label: '기분',
                threshold: {
                  y: 3,
                  aboveColor: lineColorConfigs.mood.main,
                  belowColor: lineColorConfigs.mood.sub,
                },
                dot: {
                  radius: 4,
                  fill: '#ffd903',
                  stroke: '#ffffff',
                },
                curve: 'monotone',
              },
              {
                yKey: LINE_LEGEND_COLOR_KEYS[1],
                label: '수면의 질',
                threshold: {
                  y: 3,
                  aboveColor: lineColorConfigs.sleepQuality.main,
                  belowColor: lineColorConfigs.sleepQuality.sub,
                },
                dot: {
                  radius: 4,
                  fill: lineColorConfigs.sleepQuality.main,
                  stroke: '#ffffff',
                },
                curve: 'monotone',
              },
              {
                yKey: LINE_LEGEND_COLOR_KEYS[2],
                label: '통제감',
                threshold: {
                  y: 3,
                  aboveColor: lineColorConfigs.control.main,
                  belowColor: lineColorConfigs.control.sub,
                },
                dot: {
                  radius: 4,
                  fill: lineColorConfigs.control.main,
                  stroke: '#ffffff',
                },
                curve: 'monotone',
              },
              {
                yKey: LINE_LEGEND_COLOR_KEYS[3],
                label: '수행 만족도',
                threshold: {
                  y: 3,
                  aboveColor: lineColorConfigs.goalSatisfaction.main,
                  belowColor: lineColorConfigs.goalSatisfaction.sub,
                },
                dot: {
                  radius: 4,
                  fill: lineColorConfigs.goalSatisfaction.main,
                  stroke: '#ffffff',
                },
                curve: 'monotone',
              },
            ]}
            // debugLayout
            legend={{
              position: 'bottom',
              wrap: true,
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
            theme={{
              series: mainLineColors,
            }}
            width={chartWidth}
            height={240}
          />
        </View>
      </ThemedView>

      <ThemedView style={styles.heatmapCard}>
        <View style={styles.heatmapHeaderRow}>
          <View>
            <ThemedText type="subtitle" style={styles.cardTitle}>
              기록 현황
            </ThemedText>
            <ThemedText style={styles.heatmapCaption}>
              이번달의 입력 상태를 확인해보세요.
            </ThemedText>
          </View>
          <View style={styles.heatmapHeaderRight}>
            <View style={styles.heatmapMeta}>
              <ThemedText type="subtitle" style={styles.heatmapPercent}>
                {current.summary.goalPercent}
              </ThemedText>
              <ThemedText style={styles.heatmapSubText}>20/30</ThemedText>
            </View>
          </View>
        </View>
        <View style={styles.heatmapGridWide}>
          {current.heatmap.map((level, index) => (
            <View key={index} style={styles.heatmapCellWrap}>
              <View
                style={[
                  styles.heatCell,
                  { backgroundColor: heatColors[level] },
                ]}
              />
              <ThemedText style={styles.heatmapCellPercentText}>
                {Math.round((level / 4) * 100)}%
              </ThemedText>
            </View>
          ))}
        </View>

        <View style={styles.dateRow}>
          {current.dates.map((date, index) => (
            <View key={date} style={styles.dateColumn}>
              <View style={styles.dateInfo}>
                <ThemedText style={styles.dayLabelTextInDate}>
                  {dayLabels[index]}
                </ThemedText>
                <ThemedText style={styles.dayButtonDate}>{date}</ThemedText>
              </View>
              <Pressable
                style={styles.dayEditButton}
                onPress={() =>
                  router.push(`/recode/${current.entryIds[index]}/edit`)
                }
              >
                <ThemedText style={styles.dayButtonEdit}>수정</ThemedText>
                <MaterialIcons name="edit" size={12} color="#0A7EA4" />
              </Pressable>
            </View>
          ))}
        </View>
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    flexGrow: 1,
    padding: basicPadding,
    backgroundColor: '#F8FBFD',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: '700',
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#F4FBFF',
  },
  filterButtonText: {
    color: '#0A7EA4',
    fontSize: 14,
    fontWeight: '700',
  },
  dateCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 24,
    backgroundColor: '#ffffff',
    shadowColor: '#000000',
    shadowOpacity: 0.05,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 5,
    marginBottom: 16,
  },
  navButton: {
    width: 36,
    height: 36,
    borderRadius: 999,
    backgroundColor: '#F4FBFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledButton: {
    opacity: 0.4,
  },
  navButtonText: {
    color: '#0A7EA4',
    fontSize: 18,
    fontWeight: '700',
  },
  disabledText: {
    color: '#B9D8E9',
  },
  dateRangeText: {
    color: '#0F4C70',
    fontSize: 16,
    fontWeight: '700',
  },
  summaryCard: {
    borderRadius: 24,
    paddingTop: 20,
    paddingHorizontal: 16,
    paddingBottom: 25,
    backgroundColor: '#ffffff',
    shadowColor: '#000000',
    shadowOpacity: 0.05,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 5,
    marginBottom: 16,
  },
  summaryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  summaryIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  sleepSummaryIcon: {
    backgroundColor: '#F0EEFF',
  },
  summaryTextGroup: {
    flex: 1,
    alignItems: 'flex-start',
  },
  summaryTitle: {
    color: '#5B6670',
    fontSize: 16,
    marginBottom: 4,
  },
  summaryLargeValue: {
    fontSize: 35,
    fontWeight: '800',
    color: '#121826',
    lineHeight: 48,
  },
  summarySubText: {
    color: '#0A7EA4',
    fontSize: 16,
    marginTop: 5,
    backgroundColor: '#f7f9faef',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  metricGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: -2,
  },
  metricCard: {
    width: '25%',
    alignItems: 'center',
    paddingHorizontal: 2,
  },
  metricName: {
    color: '#5B6670',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 12,
  },
  metricValue: {
    color: '#121826',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 6,
  },
  metricLargeValue: {
    fontSize: 23,
    fontWeight: '800',
    color: '#121826',
    marginTop: 4,
    textAlign: 'center',
  },
  metricScaleSuffix: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  metricIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moodMetricIcon: {
    backgroundColor: '#EEF8E7',
  },
  qualityMetricIcon: {
    backgroundColor: '#EAF7FC',
  },
  controlMetricIcon: {
    backgroundColor: '#FFF4E2',
  },
  goalMetricIcon: {
    backgroundColor: '#FFF1D9',
  },
  metricHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  flowBarCard: {
    borderRadius: 24,
    padding: cardPadding,
    backgroundColor: '#ffffff',
    shadowColor: '#000000',
    shadowOpacity: 0.05,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 5,
    marginBottom: 16,
  },
  flowLineCard: {
    borderRadius: 24,
    padding: 18,
    backgroundColor: '#ffffff',
    shadowColor: '#000000',
    shadowOpacity: 0.05,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 5,
    marginBottom: 16,
  },
  cardHeaderWithButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  cardDescription: {
    color: '#5B6670',
    fontSize: 14,
    marginTop: 6,
    lineHeight: 21,
  },
  editButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#F4FBFF',
  },
  editButtonText: {
    color: '#0A7EA4',
    fontSize: 14,
    fontWeight: '700',
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 999,
    marginRight: 6,
  },
  legendText: {
    color: '#5B6670',
    fontSize: 14,
  },
  chartArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    minHeight: 170,
  },
  yAxisColumn: {
    justifyContent: 'space-between',
    height: 140,
    marginRight: 10,
    backgroundColor: 'ligh',
  },
  graphColumns: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 140,
  },
  graphColumn: {
    width: '12%',
    alignItems: 'center',
  },
  sleepBar: {
    width: '100%',
    borderRadius: 999,
    backgroundColor: '#DDDEFF',
  },
  dot: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 999,
  },
  chartDay: {
    marginTop: 10,
    color: '#5B6670',
    fontSize: 14,
  },
  dateRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 10,
  },
  dateColumn: {
    width: '13%',
    alignItems: 'center',
  },
  dateText: {
    color: '#5B6670',
    fontSize: 14,
    marginBottom: 5,
  },
  dayEditButton: {
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 10,
    backgroundColor: '#F4FBFF',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
  },
  dayButtonDate: {
    color: '#5B6670',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  dayButtonEdit: {
    color: '#0A7EA4',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  legendBoxRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  legendBox: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#D8E7F5',
    backgroundColor: '#F7F9FB',
    paddingVertical: 12,
    paddingHorizontal: 6,
    marginRight: 6,
  },
  legendBoxText: {
    color: '#5B6670',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  lineChartArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    minHeight: 170,
    backgroundColor: 'white',
  },
  lineColumns: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 140,
  },
  lineColumn: {
    width: '12%',
    alignItems: 'center',
  },
  lineDot: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 999,
  },
  heatmapCard: {
    borderRadius: 24,
    paddingTop: 20,
    paddingHorizontal: 16,
    paddingBottom: 25,
    backgroundColor: '#ffffff',
    shadowColor: '#000000',
    shadowOpacity: 0.05,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 5,
    marginBottom: 32,
  },
  heatmapHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  heatmapHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  heatmapCaption: {
    color: '#5B6670',
    fontSize: 14,
  },
  heatmapMeta: {
    alignItems: 'flex-end',
  },
  heatmapPercent: {
    fontSize: 24,
    fontWeight: '700',
    color: '#121826',
  },
  heatmapSubText: {
    color: '#5B6670',
    fontSize: 14,
  },
  heatmapGridWide: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 10,
  },
  heatCell: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 6,
  },
  heatmapCellWrap: {
    width: '12%',
    alignItems: 'center',
  },
  heatmapCellPercentText: {
    marginTop: 8,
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
    marginBottom: 4,
  },
});
