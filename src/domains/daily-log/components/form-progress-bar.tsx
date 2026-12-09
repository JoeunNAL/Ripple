import { MindLogPalette } from '@/constants/theme';
import { StyleSheet, View } from 'react-native';

type FormProgressBarProps = {
  completedCount: number;
  totalCount: number;
};

export function FormProgressBar({
  completedCount,
  totalCount,
}: FormProgressBarProps) {
  return (
    <View
      style={styles.track}
      accessibilityRole={'progressbar'}
      accessibilityValue={{
        min: 0,
        max: totalCount,
        now: completedCount,
      }}
    >
      {Array.from({ length: totalCount }, (_, index) => (
        <View
          key={index}
          style={[
            styles.segment,
            index < completedCount && styles.segmentComplete,
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 7,
  },
  segment: {
    width: 18,
    height: 5,
    borderRadius: 3,
    backgroundColor: MindLogPalette.ringTrack,
  },
  segmentComplete: {
    backgroundColor: MindLogPalette.primary,
  },
});
