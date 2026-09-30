import { AnalysisChartValues } from '@/domains/daily-log/constants/chart-sample';
import {
  NonRatingFieldKey,
  RatingKey,
  TimeKey,
} from '@/domains/daily-log/types/form';
import { MetricName, MetricServerKey } from '@/domains/daily-log/types/key';

// 타입가드를 위한 상수
export const TIME_KEYS = ['bedTime', 'wakeTime'] as const;
export const RATING_KEYS = [
  'mood',
  'sleepQuality',
  'controlLevel',
  'goalSatisfaction',
] as const;

const NON_RATING_KEY_SET = new Set<string>([
  'sleepDuration',
  'utcBedTime',
  'utcWakeTime',
]);

export const metricAnalysisKeyMap = {
  [MetricName.TOTAL_SLEEP_DURATION]: 'sleep',
  [MetricName.MOOD]: 'mood',
  [MetricName.SLEEP_QUALITY]: 'sleep_quality',
  [MetricName.CONTROL_LEVEL]: 'control',
  [MetricName.GOAL_SATISFACTION]: 'goal_satisfaction',
} satisfies Partial<Record<MetricServerKey, keyof AnalysisChartValues>>;

export const isTimeKey = (key: string): key is TimeKey => {
  return TIME_KEYS.includes(key as TimeKey);
};

export const isRatingKey = (key: string): key is RatingKey => {
  return RATING_KEYS.includes(key as RatingKey);
};

export const isNonRatingKey = (key: string): key is NonRatingFieldKey => {
  return NON_RATING_KEY_SET.has(key);
};

export const isValidMetricName = (
  name: string,
): name is keyof typeof metricAnalysisKeyMap => {
  return name in metricAnalysisKeyMap;
};
