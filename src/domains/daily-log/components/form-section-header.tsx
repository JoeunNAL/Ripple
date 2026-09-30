import FormSectionDescription from '@/domains/daily-log/components/form-section-description';
import FormSubTitle from '@/domains/daily-log/components/form-sub-title';
import type { DimensionValue, StyleProp, TextStyle } from 'react-native';
import { View } from 'react-native';

interface FormSectionHeaderProps {
  title: string;
  description: string;
  titleStyle?: StyleProp<TextStyle>;
  marginBottom?: number;
  width?: DimensionValue;
}

export default function FormSectionHeader({
  title,
  description,
  titleStyle,
  marginBottom,
  width,
}: FormSectionHeaderProps) {
  return (
    <View style={{ marginBottom, width }}>
      <FormSubTitle style={titleStyle}>{title}</FormSubTitle>
      <FormSectionDescription>{description}</FormSectionDescription>
    </View>
  );
}
