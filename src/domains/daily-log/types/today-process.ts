import { MetricName } from '@/domains/daily-log/types/key';

export type MetricProgressState = Partial<Record<MetricName, boolean>>;

export interface MetricCompletionStatus {
  key: MetricName;
  is_completed: boolean;
}
