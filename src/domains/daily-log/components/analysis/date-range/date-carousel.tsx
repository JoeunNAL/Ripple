import { ThemedText } from '@/components/themed-text';
import { MindLogPalette } from '@/constants/theme';
import DataRangeNavButton from '@/domains/daily-log/components/analysis/date-range/date-range-nav-button';
import { StyleSheet, View } from 'react-native';

interface buttonConfig {
  label: string;
  onPress: () => void;
  disabled: boolean;
}

interface PageHeaderProps {
  start: string;
  end: string;
  prevButton: buttonConfig;
  nextButton: buttonConfig;
}

export default function DateCarousel({
  start,
  end,
  prevButton,
  nextButton,
}: PageHeaderProps) {
  return (
    <View style={styles.dateCard}>
      <DataRangeNavButton
        text={prevButton.label}
        disabled={prevButton.disabled}
        onPress={prevButton.onPress}
      />
      <ThemedText
        style={styles.dateRangeText}
      >{`${start} ~ ${end}`}</ThemedText>
      <DataRangeNavButton
        text={nextButton.label}
        disabled={nextButton.disabled}
        onPress={nextButton.onPress}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  dateCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dateRangeText: {
    color: MindLogPalette.text,
    fontSize: 16,
    fontWeight: '700',
  },
});
