import { ThemedText } from '@/components/themed-text';
import { MindLogPalette } from '@/constants/theme';
import type { StyleProp, TextStyle } from 'react-native';
import { StyleSheet } from 'react-native';

export default function FormSubTitle({
  children,
  style,
}: {
  children: string | React.ReactNode;
  style?: StyleProp<TextStyle>;
}) {
  return (
    <ThemedText type="subtitle" style={[styles.title, style]}>
      {children}
    </ThemedText>
  );
}

const styles = StyleSheet.create({
  title: {
    color: MindLogPalette.text,
    marginBottom: 8,
  },
});
