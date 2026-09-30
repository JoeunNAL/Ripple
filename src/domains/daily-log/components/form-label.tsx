import { ThemedText } from '@/components/themed-text';
import { StyleSheet } from 'react-native';

export default function FormLabel({
  children,
}: {
  children: string | React.ReactNode;
}) {
  return (
    <ThemedText type="subtitle" style={styles.ratingLabel}>
      {children}
    </ThemedText>
  );
}

const styles = StyleSheet.create({
  ratingLabel: {
    fontSize: 15,
    // color: '#334150',
    color: '#436174',
    fontWeight: '600',
  },
});
