import { ThemedText } from '@/components/themed-text';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

export default function WheelPicker({
  text,
  unit,
  onUpClick,
  onDownClick,
}: {
  text: string;
  unit: string;
  onUpClick: () => void;
  onDownClick: () => void;
}) {
  return (
    <View style={styles.pickerContainer}>
      <Pressable onPress={onUpClick} style={styles.navButton}>
        <ThemedText style={styles.navArrow}>▲</ThemedText>
      </Pressable>
      <ThemedText style={styles.selectedValue}>{text}</ThemedText>
      <Pressable onPress={onDownClick} style={styles.navButton}>
        <ThemedText style={styles.navArrow}>▼</ThemedText>
      </Pressable>
      <ThemedText style={styles.unitLabel}>{unit}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  pickerContainer: {
    flex: 1,
    borderRadius: 14,
    padding: 10,
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#f6fbff',
  },
  navButton: {
    padding: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  navArrow: {
    fontSize: 14,
    color: '#4B7B90',
  },
  selectedValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#163450',
    textAlign: 'center',
    backgroundColor: 'white',
  },
  unitLabel: {
    fontSize: 11,
    color: '#64748b',
    textAlign: 'center',
  },
});
