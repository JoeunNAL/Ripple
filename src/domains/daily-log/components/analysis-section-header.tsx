import { ThemedText } from '@/components/themed-text';
import { StyleSheet, View } from 'react-native';

type AnalysisSectionHeaderProps = {
  title: string;
  description?: string;
};

export default function AnalysisSectionHeader({
  title,
  description,
}: AnalysisSectionHeaderProps) {
  return (
    <View style={styles.cardHeaderWithButton}>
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
  cardHeaderWithButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  cardDescription: {
    color: '#5B6670',
    fontSize: 12,
    marginTop: 4,
    lineHeight: 18,
  },
});
