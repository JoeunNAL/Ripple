import { ThemedText } from '@/components/themed-text';
import { MindLogPalette } from '@/constants/theme';
import { DateRangeNavButtonProps } from '@/domains/daily-log/types/analysis';
import { Pressable, StyleSheet } from 'react-native';

export default function DataRangeNavButton({
  text,
  disabled,
  onPress,
}: DateRangeNavButtonProps) {
  return (
    <Pressable
      style={[styles.navButton, disabled && styles.disabledButton]}
      onPress={onPress}
      disabled={disabled}
    >
      <ThemedText
        style={[styles.navButtonText, disabled && styles.disabledText]}
      >
        {text}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  navButton: {
    width: 36,
    height: 36,
    borderRadius: 999,
    backgroundColor: MindLogPalette.ringTrack,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledButton: {
    opacity: 0.4,
  },
  navButtonText: {
    color: MindLogPalette.primary,
    fontSize: 25,
    fontWeight: '700',
  },
  disabledText: {
    color: MindLogPalette.secondary,
  },
});
