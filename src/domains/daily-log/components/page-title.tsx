import { ThemedText } from '@/components/themed-text';
import { PageHeaderProps } from '@/domains/daily-log/types/analysis';
import { StyleSheet, View } from 'react-native';

export default function PageTitle({ title, subtitle }: PageHeaderProps) {
  return (
    <View style={styles.titleWrap}>
      <ThemedText type="title" style={styles.title}>
        {title}
      </ThemedText>
      {subtitle ? (
        <ThemedText style={styles.subtitle}>{subtitle}</ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  titleWrap: {
    gap: 4,
  },
  title: {
    color: '#466072',
    fontSize: 24,
    lineHeight: 32,
  },
  subtitle: {
    color: '#5B6670',
    fontSize: 13,
    lineHeight: 20,
  },
});
