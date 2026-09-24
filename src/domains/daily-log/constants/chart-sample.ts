import { Nullable } from '../types/form';

export interface LogAnalysisResponse {
  start_date: string;
  end_date: string;
  total_active_metrics: number;
  summary: AnalysisSummary;
  chart: AnalysisChartValues;
  heatmap: AnalysisHeatmapItem[];
}

// TODO: 제거예정
export interface LocalLogAnalysisResponse {
  start_date: string;
  end_date: string;
  summary: AnalysisSummary;
  values: AnalysisValues;
}

export interface AnalysisSummary {
  sleep_avg: number;
  metrics_avg: AnalysisMetricAverages;
  record_completion_percent: number;
  monthly_record: AnalysisMonthlyRecord[];
}

export interface AnalysisMetricAverages {
  mood: number;
  sleep_quality: number;
  control: number;
  goal_satisfaction: number;
}

export interface AnalysisMonthlyRecord {
  year_month: string;
  total_days: number;
  recorded_days: number;
}

export interface AnalysisChartValues {
  sleep: Nullable<number>[];
  mood: Nullable<number>[];
  sleep_quality: Nullable<number>[];
  control: Nullable<number>[];
  goal_satisfaction: Nullable<number>[];
  // heatmap: Nullable<number>[];
}

// TODO: 제거예정
export interface AnalysisValues {
  sleep: Nullable<number>[];
  mood: Nullable<number>[];
  sleep_quality: Nullable<number>[];
  control: Nullable<number>[];
  goal_satisfaction: Nullable<number>[];
  heatmap: Nullable<number>[];
}

export interface AnalysisHeatmapItem {
  date: string;
  day_of_week: string;
  recorded_count: number;
}

export const temp: LogAnalysisResponse = {
  start_date: '2026-04-28',
  end_date: '2026-05-04',
  total_active_metrics: 7,
  summary: {
    sleep_avg: 456,
    metrics_avg: {
      mood: 3.14,
      sleep_quality: 3,
      control: 3.14,
      goal_satisfaction: 2.57,
    },
    record_completion_percent: 66,
    monthly_record: [
      {
        year_month: '2026-04',
        total_days: 30,
        recorded_days: 18,
      },
      {
        year_month: '2026-05',
        total_days: 31,
        recorded_days: 4,
      },
    ],
  },
  chart: {
    sleep: [7.3, 8.1, 6.5, 7.8, 9.2, 6.9, 7.4],
    mood: [2, 5, 1, 5, 3, 2, 4],
    sleep_quality: [1, 5, 2, 5, 3, 1, 4],
    control: [2, 4, 1, 5, 3, 2, 5],
    goal_satisfaction: [1, 4, 2, 3, 2, 5, 1],
  },
  heatmap: [
    {
      date: '2026-04-28',
      day_of_week: '화',
      recorded_count: 1,
    },
    {
      date: '2026-04-29',
      day_of_week: '수',
      recorded_count: 2,
    },
    {
      date: '2026-04-30',
      day_of_week: '목',
      recorded_count: 4,
    },
    {
      date: '2026-05-01',
      day_of_week: '금',
      recorded_count: 7,
    },
    {
      date: '2026-05-02',
      day_of_week: '토',
      recorded_count: 3,
    },
    {
      date: '2026-05-03',
      day_of_week: '일',
      recorded_count: 5,
    },
    {
      date: '2026-05-04',
      day_of_week: '월',
      recorded_count: 2,
    },
  ],
};

// 분석페이지를 위한 임시 데이터
// export const weeklyData: Record<, WeekOptions> = {
//   이번주: {
//     range: {
//       start: '2026-04-28',
//       end: '2026-05-04',
//     },
//     summary: {
//       sleep: '7시간 24분',
//       goalPercent: '66%',
//     },
//     chart: {
//       sleep: [7.3, 8.1, 6.5, 7.8, 9.2, 6.9, 7.4],
//       mood: [2, 5, 1, 5, 3, 2, 4],
//       sleepQuality: [1, 5, 2, 5, 3, 1, 4],
//       control: [2, 4, 1, 5, 3, 2, 5],
//       goalSatisfaction: [1, 4, 2, 3, 2, 5, 1],
//     },
//     heatmap: [
//       { date: '2026-04-28', value: 1 },
//       { date: '2026-04-29', value: 2 },
//       { date: '2026-04-30', value: 4 },
//       { date: '2026-05-01', value: 1 },
//       { date: '2026-05-02', value: 3 },
//       { date: '2026-05-03', value: 5 },
//       { date: '2026-05-04', value: 2 },
//     ],
//   },
//   지난주: {
//     range: {
//       start: '2026-04-21',
//       end: '2026-04-27',
//     },
//     summary: {
//       sleep: '9시간 00분',
//       goalPercent: '58%',
//     },
//     chart: {
//       sleep: [6.8, 7.0, 7.3, 9.9, 7.1, 8.7, 7.0],
//       mood: [1, 5, 2, 3, 5, 1, 4],
//       sleepQuality: [1, 4, 2, 3, 5, 1, 4],
//       control: [1, 3, 2, 4, 5, 2, 4],
//       goalSatisfaction: [4, 1, 5, 2, 3, 5, 2],
//     },
//     heatmap: [
//       { date: '2026-04-21', value: 1 },
//       { date: '2026-04-22', value: 2 },
//       { date: '2026-04-23', value: 2 },
//       { date: '2026-04-24', value: 1 },
//       { date: '2026-04-25', value: 3 },
//       { date: '2026-04-26', value: 2 },
//       { date: '2026-04-27', value: 2 },
//     ],
//   },
//   '2주 전': {
//     range: {
//       start: '2026-04-14',
//       end: '2026-04-20',
//     },
//     summary: {
//       sleep: '6시간 45분',
//       goalPercent: '51%',
//     },
//     chart: {
//       sleep: [6.5, 6.6, 8.8, 6.4, 10.7, 6.5, 6.7],
//       mood: [1, 4, 2, 1, 5, 2, 3],
//       sleepQuality: [1, 3, 2, 1, 5, 2, 3],
//       control: [1, 2, 1, 2, 5, 2, 4],
//       goalSatisfaction: [2, 5, 1, 3, 4, 1, 4],
//     },
//     heatmap: [
//       { date: '2026-04-14', value: 1 },
//       { date: '2026-04-15', value: 1 },
//       { date: '2026-04-16', value: 2 },
//       { date: '2026-04-17', value: 5 },
//       { date: '2026-04-18', value: 2 },
//       { date: '2026-04-19', value: 1 },
//       { date: '2026-04-20', value: 2 },
//     ],
//   },
// };

// 분석페이지 5점 척도 라인차트용 임시 데이터
export const lineChartData = [
  {
    month: 'Jan',
    sleep: 6.8,
    mood: 1,
    sleepQuality: 1,
    control: 1,
    goalSatisfaction: 2,
  },
  {
    month: 'Feb',
    sleep: 9.5,
    mood: 4,
    sleepQuality: 3,
    control: 2,
    goalSatisfaction: 3,
  },
  {
    month: 'Mar',
    sleep: 7.3,
    mood: 2,
    sleepQuality: 2,
    control: 1,
    goalSatisfaction: 4,
  },
  {
    month: 'Apr',
    sleep: 8.1,
    mood: 1,
    sleepQuality: 1,
    control: 2,
    goalSatisfaction: 2,
  },
  {
    month: 'May',
    sleep: 6.4,
    mood: 5,
    sleepQuality: 5,
    control: 5,
    goalSatisfaction: 4,
  },
  {
    month: 'Jun',
    sleep: 9.5,
    mood: 2,
    sleepQuality: 2,
    control: 2,
    goalSatisfaction: 3,
  },
  {
    month: 'Jul',
    sleep: 7.9,
    mood: 3,
    sleepQuality: 3,
    control: 4,
    goalSatisfaction: 4,
  },
];
