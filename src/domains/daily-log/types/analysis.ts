import type { PropsWithChildren } from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import { Nullable } from './form';

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
}

export type AnalysisCardProps = PropsWithChildren<{
  marginTop?: number;
  marginBottom?: number;
  style?: StyleProp<ViewStyle>;
}>;

export interface DateRangeNavButtonProps {
  text: string;
  disabled: boolean;
  onPress: () => void;
}

export interface SleepPatternBarData {
  day: string;
  sleep: Nullable<number>;
}

export interface SleepPatternBarChartProps {
  width: number;
  data: SleepPatternBarData[];
}

export interface LikertLineChartProps {
  width: number;
  data: Record<string, string | number>[];
  selectedKeys?: string[];
}

export interface SummaryBodyProps {
  averageSleep: Nullable<number>;
  metrics: {
    mood: Nullable<number>;
    sleepQuality: Nullable<number>;
    control: Nullable<number>;
    goalSatisfaction: Nullable<number>;
  };
}
