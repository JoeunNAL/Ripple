import { ThemedView } from '@/components/themed-view';
import { StyleSheet } from 'react-native';
import { CARD_HORIZONTAL_PADDING_PX } from '../../constants/analysis';
import { AnalysisCardProps } from '../../types/analysis';

export default function AnalysisCard({
  children,
  marginTop,
  marginBottom = 16,
  style,
}: AnalysisCardProps) {
  return (
    <ThemedView style={[styles.card, style, { marginTop, marginBottom }]}>
      {children}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    backgroundColor: '#ffffff',
    shadowColor: '#000000',
    shadowOpacity: 0.05,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 5,
    paddingHorizontal: CARD_HORIZONTAL_PADDING_PX,
    paddingTop: 20,
    paddingBottom: 25,
  },
});
