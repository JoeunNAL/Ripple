import { ThemedText } from '@/components/themed-text';
import { MindLogPalette } from '@/constants/theme';
import { StyleSheet } from 'react-native';

export function TodayProgressFooter() {
  return (
    <ThemedText style={styles.footerHint}>
      모든 항목을 입력하면 더 정확한 분석이 가능해요.
    </ThemedText>
  );
}

const styles = StyleSheet.create({
  footerHint: {
    color: MindLogPalette.mutedText,
    fontSize: 14,
    lineHeight: 18,
    textAlign: 'center',
    paddingHorizontal: 8,
  },
});