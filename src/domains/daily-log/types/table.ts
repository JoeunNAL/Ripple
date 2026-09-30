import type { TOTAL_SLEEP_DURATION_CLIENT_KEY } from '@/domains/daily-log/constants/metric';
import type { MetricName } from '@/domains/daily-log/types/key';
import { BaseTimestamp } from '@/domains/user/types/table';

export interface DailyLogTable extends BaseTimestamp {
  id: string;
  metric_id: number;
  date: string;
  timezone: string;
  value_string: string;
  value_numeric: number;
  user_id: string;
  device_id: string;
  is_synced: boolean;
}

export interface MetricTable extends BaseTimestamp {
  id: number;
  name: string;
  value_format: string;
  version: number;
  is_active: boolean;
  description: string;
  unit: string;
}

// daily_log와 metric 테이블을 inner JOIN 결과 타입
export interface DailyLogWithMetricRow extends DailyLogTable {
  metric_name: string;
}

export enum FieldDataType {
  STRING = 'string',
  NUMERIC = 'numeric',
}

export enum InputComponentType {
  FIVE_POINT_SCALE = 'five_point_scale',
  TIME_PICKER = 'time_picker',
  DURATION_TEXT = 'duration_text',
  TEXT = 'text',
}

export type StringMetricClientKey = 'wakeTime' | 'bedTime';
export type NumericMetricClientKey =
  | 'mood'
  | 'sleepQuality'
  | 'controlLevel'
  | 'goalSatisfaction';
export type MetricClientKey =
  | StringMetricClientKey
  | NumericMetricClientKey
  | typeof TOTAL_SLEEP_DURATION_CLIENT_KEY;

export type MetricConfig = StringMetricConfig | NumericMetricConfig;

export interface MetricConfigBase {
  id: number;
  type: MetricName;
  client_key: MetricClientKey;
  label: string;
  input_component: InputComponentType;
  is_active: boolean;
  description: string;
  unit: string | null;
  version: number;
  display_order: number;
}

export interface StringMetricConfig extends MetricConfigBase {
  value_type: FieldDataType.STRING;
  client_key: StringMetricClientKey;
}

export interface NumericMetricConfig extends MetricConfigBase {
  value_type: FieldDataType.NUMERIC;
  client_key: NumericMetricClientKey | typeof TOTAL_SLEEP_DURATION_CLIENT_KEY;
}
