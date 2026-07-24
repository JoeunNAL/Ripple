import { ThemedText } from '@/components/themed-text';
import { StyleSheet } from 'react-native';

export default function FormSubTitle({
  children,
}: {
  children: string | React.ReactNode;
}) {
  return (
    <ThemedText type="subtitle" style={styles.title}>
      {children}
    </ThemedText>
  );
}

const styles = StyleSheet.create({
  title: {
    marginBottom: 4,
  },
});
