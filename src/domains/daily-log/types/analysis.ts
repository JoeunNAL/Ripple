import type { PropsWithChildren } from 'react';
import { StyleProp, ViewStyle } from 'react-native';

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
