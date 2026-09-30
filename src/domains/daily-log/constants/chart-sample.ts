import { Nullable } from '@/domains/daily-log/types/form';

export interface LogAnalysisResponse {
  start_date: string;
  end_date: string;
  total_active_metrics: number;
  summary: AnalysisSummary;
  chart: AnalysisChartValues;
  heatmap: AnalysisHeatmapItem[];
}

export interface AnalysisSummary {
  sleep_avg: Nullable<number>;
  metrics_avg: AnalysisMetricAverages;
  record_completion_percent: number;
  monthly_record: AnalysisMonthlyRecord[];
}

export interface AnalysisMetricAverages {
  mood: Nullable<number>;
  sleep_quality: Nullable<number>;
  control: Nullable<number>;
  goal_satisfaction: Nullable<number>;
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

export interface AnalysisHeatmapItem {
  date: string;
  day_of_week: string;
  recorded_count: number;
}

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
