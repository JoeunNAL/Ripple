import WheelPicker from '@/components/wheel-picker';
import {
  amText,
  DayOption,
  Daypart,
  pmText,
  sleepTimeTickerConfig,
  todayText,
  yesterdayText,
} from '@/domains/daily-log/hooks/use-daily-log-creation';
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
  if (dayOption === todayText) {
    return yesterdayText;
  } else {
    return todayText;
  }
}

function getNewDaypartValue(daypart: Daypart) {
  if (daypart === amText) {
    return pmText;
  } else {
    return amText;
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
