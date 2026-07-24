import { MetricName } from './key';

export type MetricProgressState = Partial<Record<MetricName, boolean>>;

export interface MetricCompletionStatus {
  key: MetricName;
  is_completed: boolean;
}
