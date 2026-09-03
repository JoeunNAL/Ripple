import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { lineChartData } from '@/domains/daily-log/constants/chart';
import { MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Fragment, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { BarChart, LineChart } from 'react-native-chart-kit/v2';
import { Rect } from 'react-native-svg';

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

function formatAsFiveScale(values: number[]) {
  const avg = computeAverage(values);
  return `${avg.toFixed(1)}/5`;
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
    hours > 0 ? `${hours}h` : '',
    minutes > 0 ? `${minutes}m` : '',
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
              {formatAsFiveScale(current.chart.mood)}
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
              {formatAsFiveScale(current.chart.quality)}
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
            <ThemedText style={styles.metricName}>목표 수행 만족도</ThemedText>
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
            width={410}
            height={170}
            barRadius={50}
            showHorizontalGridLines={false}
            yDomain={{ min: 0, max: 10 }}
            formatYLabel={value => `${value}h`}
            renderBar={barProps => {
              console.log('barProps.seriesIndexssecond:', barProps.bar);
              // const { bar, fill, radius } = barProps;

              return (
                <Fragment key={barProps.bar.seriesIndex}>
                  {/* TODO: key 명칭 수정 */}
                  (barProps.bar.seriesIndex === 0) && (
                  {
                    /* TODO: 권장 수면시간 가이드라인 */
                    // <Line y1={8} y2={8} stroke="black" />
                  }
                  )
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
            theme={
              {
                // labelColor: '#5B6670',
                // seriesColors: ['#10b981'], // 막대 색상 지정
                // colors: {
                //   primary: '#10b981', // 기본 막대 색상 지정
                // },
              }
            }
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
            <ThemedText style={styles.legendBoxText}>수면시간</ThemedText>
          </View>
          <View style={styles.legendBox}>
            <ThemedText style={styles.legendBoxText}>기분</ThemedText>
          </View>
          <View style={styles.legendBox}>
            <ThemedText style={styles.legendBoxText}>수면의 질</ThemedText>
          </View>
          <View style={styles.legendBox}>
            <ThemedText style={styles.legendBoxText}>통제감</ThemedText>
          </View>
        </View>
        <View style={styles.lineChartArea}>
          <LineChart
            data={lineChartData}
            xKey="month"
            series={[
              {
                yKey: 'mood',
                label: '기분',
                threshold: {
                  y: 3,
                  aboveColor: '#ffd903',
                  belowColor: '#fafd61',
                },
                dot: {
                  radius: 4,
                  fill: '#ffd903',
                  stroke: '#ffffff',
                },
                curve: 'monotone',
              },
              {
                yKey: 'quality',
                label: '수면의 질',
                threshold: {
                  y: 3,
                  aboveColor: '#54C2B8',
                  belowColor: '#b7f2ed',
                },
                dot: {
                  radius: 4,
                  fill: '#54C2B8',
                  stroke: '#ffffff',
                },
                curve: 'monotone',
              },
              {
                yKey: 'control',
                label: '통제감',
                threshold: {
                  y: 3,
                  aboveColor: '#404cbb',
                  belowColor: '#c6c9e6',
                },
                dot: {
                  radius: 4,
                  fill: '#404cbb',
                  stroke: '#ffffff',
                },
                curve: 'monotone',
              },
              {
                yKey: 'goalSatisfaction',
                label: '기분',
                threshold: {
                  y: 3,
                  aboveColor: '#e88a0f',
                  belowColor: '#ffddaf',
                },
                dot: {
                  radius: 4,
                  fill: '#e88a0f',
                  stroke: '#ffffff',
                },
                curve: 'monotone',
              },
            ]}
            referenceLines={[
              {
                y: 3,
                label: 'Plan',
                labelContainer: true,
                strokeDasharray: [5, 4],
              },
            ]}
            width={410}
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
            <ThemedText style={styles.heatmapCaption}>4월 기록률</ThemedText>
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

        {/* 히트맵 리젠드 */}
        {/* <View style={styles.heatmapLegendRow}>
          <View style={styles.heatmapLegendItem}>
            <View
              style={[
                styles.heatmapLegendColor,
                { backgroundColor: heatColors[0] },
              ]}
            />
            <ThemedText style={styles.heatmapLegendText}>0%</ThemedText>
          </View>
          <View style={styles.heatmapLegendItem}>
            <View
              style={[
                styles.heatmapLegendColor,
                { backgroundColor: heatColors[1] },
              ]}
            />
            <ThemedText style={styles.heatmapLegendText}>40%</ThemedText>
          </View>
          <View style={styles.heatmapLegendItem}>
            <View
              style={[
                styles.heatmapLegendColor,
                { backgroundColor: heatColors[2] },
              ]}
            />
            <ThemedText style={styles.heatmapLegendText}>80%</ThemedText>
          </View>
          <View style={styles.heatmapLegendItem}>
            <View
              style={[
                styles.heatmapLegendColor,
                { backgroundColor: heatColors[4] },
              ]}
            />
            <ThemedText style={styles.heatmapLegendText}>100%</ThemedText>
          </View>
        </View> */}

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
    padding: 20,
    backgroundColor: '#F8FBFD',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  pageTitle: {
    fontSize: 22,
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
    fontSize: 13,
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
    fontSize: 14,
    fontWeight: '700',
  },
  summaryCard: {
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
  summaryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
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
    fontSize: 14,
    marginBottom: 2,
  },
  summaryLargeValue: {
    fontSize: 35,
    fontWeight: '800',
    color: '#121826',
    lineHeight: 48,
  },
  summarySubText: {
    color: '#0A7EA4',
    fontSize: 14,
    marginTop: 3,
    backgroundColor: '#f7f9faef',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  metricGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: -4,
  },
  metricCard: {
    width: '25%',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  metricName: {
    color: '#5B6670',
    fontSize: 12,
    lineHeight: 17,
    textAlign: 'center',
    marginTop: 10,
  },
  metricValue: {
    color: '#121826',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 6,
  },
  metricNote: {
    color: '#A8B3BD',
    fontSize: 11,
  },
  metricLargeValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#121826',
    marginTop: 4,
    textAlign: 'center',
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
    padding: 18,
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
    fontSize: 16,
    fontWeight: '700',
  },
  cardDescription: {
    color: '#5B6670',
    fontSize: 12,
    marginTop: 4,
    lineHeight: 18,
  },
  editButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#F4FBFF',
  },
  editButtonText: {
    color: '#0A7EA4',
    fontSize: 12,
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
    fontSize: 12,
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
  axisText: {
    color: '#A8B3BD',
    fontSize: 12,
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
    marginTop: 8,
    color: '#5B6670',
    fontSize: 12,
  },
  dateRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 8,
  },
  dateColumn: {
    width: '13%',
    alignItems: 'center',
  },
  dateText: {
    color: '#5B6670',
    fontSize: 13,
    marginBottom: 6,
  },
  dayEditButton: {
    paddingVertical: 6,
    paddingHorizontal: 6,
    borderRadius: 10,
    backgroundColor: '#F4FBFF',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  dayButtonDate: {
    color: '#5B6670',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 3,
  },
  dayButtonEdit: {
    color: '#0A7EA4',
    fontSize: 10,
    fontWeight: '700',
    marginBottom: 2,
  },
  legendBoxRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  legendBox: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#D8E7F5',
    backgroundColor: '#F7F9FB',
    padding: 10,
    marginRight: 8,
  },
  legendBoxText: {
    color: '#5B6670',
    fontSize: 12,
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
    padding: 14,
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
    fontSize: 12,
  },
  heatmapMeta: {
    alignItems: 'flex-end',
  },
  heatmapPercent: {
    fontSize: 22,
    fontWeight: '700',
    color: '#121826',
  },
  heatmapSubText: {
    color: '#5B6670',
    fontSize: 12,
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
  heatmapLegendRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginBottom: 12,
  },
  heatmapLegendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  heatmapLegendColor: {
    width: 16,
    height: 16,
    borderRadius: 3,
  },
  heatmapLegendText: {
    color: '#A8B3BD',
    fontSize: 12,
    fontWeight: '500',
  },
  heatmapCellWrap: {
    width: '12%',
    alignItems: 'center',
  },
  heatmapCellPercentText: {
    marginTop: 6,
    color: '#A8B3BD',
    fontSize: 11,
    fontWeight: '500',
  },
  dateInfo: {
    alignItems: 'center',
    marginBottom: 6,
  },
  dayLabelTextInDate: {
    color: '#5B6670',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 2,
  },
});
