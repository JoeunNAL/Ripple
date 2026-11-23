import { ThemedText } from '@/components/themed-text';
import { MindLogPalette } from '@/constants/theme';
import { StyleSheet, View } from 'react-native';

export interface AnalysisSectionHeaderProps {
  title: string;
  description?: string;
  marginBottom?: number;
}

export default function AnalysisSectionHeader({
  title,
  description,
  marginBottom = 20,
}: AnalysisSectionHeaderProps) {
  return (
    <View style={[styles.cardContainer, { marginBottom }]}>
      <View>
        <ThemedText type="subtitle" style={styles.cardTitle}>
          {title}
        </ThemedText>
        {description ? (
          <ThemedText style={styles.cardDescription}>{description}</ThemedText>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: MindLogPalette.text,
  },
  cardDescription: {
    color: MindLogPalette.mutedText,
    fontSize: 14,
    marginTop: 6,
    lineHeight: 21,
  },
});
