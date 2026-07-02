import { ThemedText } from '@/components/themed-text';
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
    color: '#5B6670',
    marginBottom: 10,
    fontSize: 14,
  },
});
