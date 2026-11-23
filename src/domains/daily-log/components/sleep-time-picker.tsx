import WheelPicker from '@/components/wheel-picker';
import {
  AM_TEXT,
  PM_TEXT,
  TODAY_KOREAN_TEXT,
  YESTERDAY_KOREAN_TEXT,
  sleepTimeTickerConfig,
} from '@/domains/daily-log/constants/form';
import type { DayOption, Daypart } from '@/domains/daily-log/types/form';
import { StyleSheet, View } from 'react-native';

export default function CompactSleepTimePicker({
  timeOnly = false,
  dayOption,
  hour,
  minute,
  daypart,
  onDayOptionChange,
  onHourChange,
  onMinuteChange,
  onDaypartChange,
}: {
  timeOnly?: boolean;
  dayOption: DayOption;
  hour: number;
  minute: number;
  daypart: Daypart;
  onDayOptionChange: (value: DayOption) => void;
  onHourChange: (value: number) => void;
  onMinuteChange: (value: number) => void;
  onDaypartChange: (value: Daypart) => void;
}) {
  return (
    <View style={styles.compactTimeSection}>
      <View style={styles.compactTimeRow}>
        {!timeOnly && (
          <WheelPicker
            text={dayOption}
            unit={'일'}
            flex={1.3}
            onUpClick={() => onDayOptionChange(getNewDayOptionValue(dayOption))}
            onDownClick={() =>
              onDayOptionChange(getNewDayOptionValue(dayOption))
            }
          />
        )}
        <WheelPicker
          text={String(hour).padStart(2, '0')}
          unit={'시'}
          onUpClick={() => onHourChange(hour - 1)}
          onDownClick={() => onHourChange(hour + 1)}
        />
        <WheelPicker
          text={String(minute).padStart(2, '0')}
          unit={'분'}
          onUpClick={() => onMinuteChange(minute - sleepTimeTickerConfig.gap)}
          onDownClick={() => onMinuteChange(minute + sleepTimeTickerConfig.gap)}
        />
        <WheelPicker
          text={daypart}
          unit={'구분'}
          onUpClick={() => onDaypartChange(getNewDaypartValue(daypart))}
          onDownClick={() => onDaypartChange(getNewDaypartValue(daypart))}
        />
      </View>
    </View>
  );
}

function getNewDayOptionValue(dayOption: DayOption) {
  if (dayOption === TODAY_KOREAN_TEXT) {
    return YESTERDAY_KOREAN_TEXT;
  } else {
    return TODAY_KOREAN_TEXT;
  }
}

function getNewDaypartValue(daypart: Daypart) {
  if (daypart === AM_TEXT) {
    return PM_TEXT;
  } else {
    return AM_TEXT;
  }
}

const styles = StyleSheet.create({
  compactTimeSection: {
    gap: 10,
    marginBottom: 4,
  },
  compactTimeRow: {
    flexDirection: 'row',
    gap: 10,
  },
});
