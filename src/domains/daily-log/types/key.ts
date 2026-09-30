import type { TOTAL_SLEEP_DURATION_CLIENT_KEY } from '@/domains/daily-log/constants/metric';
import type { UpdateGroupItem } from '@/domains/daily-log/types/form';

// 수집 항목을 서버와 동일한 명칭으로 유지
export enum MetricName {
  MOOD = 'mood', // 기분
  SLEEP_QUALITY = 'sleep_quality', // 수면의 질
  WAKE_TIME = 'wake_time', // 기상시간
  BED_TIME = 'bed_time', // 취침시간
  TOTAL_SLEEP_DURATION = 'total_sleep_duration', // 총 수면시간
  CONTROL_LEVEL = 'control_level', // 통제감
  GOAL_SATISFACTION = 'goal_satisfaction', // 목표 수행 만족도
}

export type MetricServerKey = (typeof MetricName)[keyof typeof MetricName];

export type MetricClientKey =
  | keyof UpdateGroupItem
  | typeof TOTAL_SLEEP_DURATION_CLIENT_KEY;
