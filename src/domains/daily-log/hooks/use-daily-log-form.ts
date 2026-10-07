import {
  AM_TEXT,
  DB_LOG_DATE_FORMAT,
  DEFAULT_TIME_ZONE,
  initialSleepTimeState,
  PM_TEXT,
  sleepTimeTickerConfig,
  TODAY_KOREAN_TEXT,
  YESTERDAY_KOREAN_TEXT,
} from '@/domains/daily-log/constants/form';
import type {
  BaseSleepTime,
  DayOption,
  Daypart,
  Nullable,
  RatingScoreLabel,
  SetSleepTimeParams,
  SleepTimeOfDay,
} from '@/domains/daily-log/types/form';
import {
  calculateCompletedCount,
  calculateSleepDurationMinutes,
  convertSleepTimeToUTCISO,
} from '@/domains/daily-log/utils';
import { isSameDayAs } from '@/utils/date';
import dayjs from 'dayjs';
import { useLocalSearchParams } from 'expo-router';
import { SetStateAction, useState } from 'react';

export function useDailyLogForm() {
  const { date } = useLocalSearchParams<{ date: string }>();

  const [ratings, setRatings] = useState({
    mood: 0,
    sleepQuality: 0,
    controlLevel: 0,
    goalSatisfaction: 0,
  });
  const [bedTime, setBedTime] = useState(initialSleepTimeState);
  const [wakeTime, setWakeTime] = useState(initialSleepTimeState);

  const timezone = DEFAULT_TIME_ZONE;
  //TODO: 타임존 적용 필요(라이브러리 변경)
  const userLocalDate = date ?? dayjs().format(DB_LOG_DATE_FORMAT);

  const utcBedTime = convertSleepTimeToUTCISO({
    sleepTime: bedTime,
    userLocalDate,
    userTimezone: timezone,
  });
  const utcWakeTime = convertSleepTimeToUTCISO({
    sleepTime: wakeTime,
    userLocalDate,
    userTimezone: timezone,
    timeOnly: true,
  });

  const sleepDuration = calculateSleepDurationMinutes(utcBedTime, utcWakeTime);
  // TODO: 기상시간,취침시간을 수면시간으로 통합하여 계산한 것을 각각 분리하여 완료 개수 표기
  const completedCount = calculateCompletedCount(ratings, sleepDuration);
  const totalCount = Object.keys(ratings).length + 2;

  const changeRatingScore = (
    key: RatingScoreLabel,
    value: Nullable<number>,
  ) => {
    setRatings(prevState => {
      return { ...prevState, [key]: value };
    });
  };

  const applyUtcToSleepTime = ({
    type,
    recodeValue = '',
    targetDate,
    // userTimezone,
  }: SetSleepTimeParams) => {
    // TODO: 라이브러리 타임존 오류로 인한 변경 적용과 userTimezone를 props로 받아서 적용해야함. 현재는 DEFAULT_TIME_ZONE으로 고정
    const timezoneDate = dayjs.utc(recodeValue).utcOffset(540);

    const hour = timezoneDate.hour();
    const baseSleepTime: BaseSleepTime = {
      hour: hour % 12,
      minute: timezoneDate.minute(),
      daypart: hour >= 12 ? PM_TEXT : AM_TEXT,
    };

    const options: SleepTimeOfDay = {
      dayOption: isSameDayAs(dayjs(targetDate), timezoneDate)
        ? TODAY_KOREAN_TEXT
        : YESTERDAY_KOREAN_TEXT,
      ...baseSleepTime,
    };

    if (type === 'bed') {
      setBedTime(options);
    } else {
      setWakeTime(options);
    }
  };

  // 시간 0~11 표기로 변경, sleepTimeTickerConfig 변수 참고
  const changeHour = (
    setter: (value: SetStateAction<SleepTimeOfDay>) => void,
    value: number,
  ) => {
    if (value < 0) value = 11;
    if (value > 11) value = 0;

    setter(prevState => ({
      ...prevState,
      hour: value,
      minute: prevState.minute ?? 0,
    }));
  };

  // 분 0~55 표기로 변경(단위 : +5분), sleepTimeTickerConfig 변수 참고
  const changeMinute = (
    setter: (value: SetStateAction<SleepTimeOfDay>) => void,
    value: number,
  ) => {
    if (value < 0) value = sleepTimeTickerConfig.minute;
    if (value > sleepTimeTickerConfig.minute) value = 0;

    setter(prevState => ({
      ...prevState,
      hour: prevState.hour ?? 0,
      minute: value,
    }));
  };

  const changeDayOption = (
    setter: (value: SetStateAction<SleepTimeOfDay>) => void,
    value: DayOption,
  ) => {
    setter(prevState => ({ ...prevState, dayOption: value }));
  };

  const changeDaypart = (
    setter: (value: SetStateAction<SleepTimeOfDay>) => void,
    value: Daypart,
  ) => {
    setter(prevState => ({ ...prevState, daypart: value }));
  };

  return {
    ratings,
    setRatings,
    bedTime,
    setBedTime,
    wakeTime,
    setWakeTime,
    completedCount,
    totalCount,
    sleepDuration,
    userLocalDate,
    changeRatingScore,
    applyUtcToSleepTime,
    changeHour,
    changeMinute,
    changeDayOption,
    changeDaypart,

    // 시간 표기 관련 변수
    utcBedTime,
    utcWakeTime,
  };
}
