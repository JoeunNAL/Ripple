import { BaseTimestamp } from '@/domains/user/repository';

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
