import { ThemedText } from '@/components/themed-text';
import { Pressable, StyleSheet } from 'react-native';

export default function SleepTimeResetButton({
  onPress,
}: {
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
    >
      <ThemedText style={styles.buttonText}>초기화</ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignSelf: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: '#E9F4FB',
  },
  buttonPressed: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#4B7B90',
    fontSize: 13,
    fontWeight: '600',
  },
});
