import type { MetricProgressState } from '@/domains/daily-log/types/today-process';

export interface TodayDataCardProps {
  activeMetricProgress: MetricProgressState;
}

export interface TodayDataListProps {
  activeMetricProgress: MetricProgressState;
}

export interface TodayProgressBadgeProps {
  completedItemCount: number;
  totalCount: number;
}
