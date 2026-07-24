import type { MetricName } from '@/domains/daily-log/types/key';
import { BaseTimestamp } from '@/domains/user/types/table';
import { TOTAL_SLEEP_DURATION_CLIENT_KEY } from '../constants/form';
import { DailyLogFormValues } from './form';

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

export interface MetricConfig {
  id: number;
  type: MetricName;
  client_key: keyof DailyLogFormValues | typeof TOTAL_SLEEP_DURATION_CLIENT_KEY;
  label: string;
  value_type: FieldDataType;
  input_component: InputComponentType;
  is_active: boolean;
  description: string;
  unit: string | null;
  version: number;
  display_order: number;
}
