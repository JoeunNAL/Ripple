import { ThemedText } from '@/components/themed-text';
import { MindLogPalette } from '@/constants/theme';
import { StyleSheet } from 'react-native';

export default function FormSectionDescription({
  children,
}: {
  children: string | React.ReactNode;
}) {
  return <ThemedText style={styles.description}>{children}</ThemedText>;
}

const styles = StyleSheet.create({
  description: {
    color: MindLogPalette.mutedText,
    fontSize: 14,
  },
});
