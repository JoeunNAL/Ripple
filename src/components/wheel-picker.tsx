import { ThemedText } from '@/components/themed-text';
import { MindLogPalette } from '@/constants/theme';
import { Pressable, StyleSheet, View } from 'react-native';

export default function WheelPicker({
  text,
  unit,
  flex = 1,
  onUpClick,
  onDownClick,
}: {
  text: string;
  unit: string;
  flex?: number;
  onUpClick: () => void;
  onDownClick: () => void;
}) {
  return (
    <View style={[styles.pickerContainer, { flex }]}>
      <Pressable
        onPress={onUpClick}
        style={({ pressed }) => [
          styles.navButton,
          pressed && styles.navButtonPressed,
        ]}
      >
        <ThemedText style={styles.navArrow}>▲</ThemedText>
      </Pressable>
      <ThemedText
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.75}
        style={styles.selectedValue}
      >
        {text}
      </ThemedText>
      <Pressable
        onPress={onDownClick}
        style={({ pressed }) => [
          styles.navButton,
          pressed && styles.navButtonPressed,
        ]}
      >
        <ThemedText style={styles.navArrow}>▼</ThemedText>
      </Pressable>
      <ThemedText style={styles.unitLabel}>{unit}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  pickerContainer: {
    padding: 2,
    alignItems: 'center',
    gap: 6,
  },
  navButton: {
    width: '100%',
    minHeight: 36,
    paddingVertical: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
    backgroundColor: MindLogPalette.primaryPale,
  },
  navButtonPressed: {
    backgroundColor: MindLogPalette.primarySoft,
  },
  navArrow: {
    fontSize: 14,
    color: MindLogPalette.primary,
  },
  selectedValue: {
    fontSize: 20,
    fontWeight: '700',
    color: MindLogPalette.text,
    textAlign: 'center',
  },
  unitLabel: {
    fontSize: 11,
    color: MindLogPalette.mutedText,
    textAlign: 'center',
  },
});
