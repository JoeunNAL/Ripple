import { SetStateAction, useState } from 'react';
import {
  DEFAULT_TIME_ZONE,
  initialSleepTimeState,
  sleepTimeTickerConfig,
} from '../constants/form';
import type {
  DayOption,
  Daypart,
  RatingScoreLabel,
  SleepTimeOfDay,
} from '../types/form';
import {
  calculateCompletedCount,
  calculateSleepDurationMinutes,
  convertSleepTimeToUTCISO,
} from '../utils';

export function useDailyLogForm() {
  const [ratings, setRatings] = useState({
    mood: 0,
    sleepQuality: 0,
    controlLevel: 0,
    goalSatisfaction: 0,
  });
  const [bedTime, setBedTime] = useState(initialSleepTimeState);
  const [wakeTime, setWakeTime] = useState(initialSleepTimeState);

  const timeZone = DEFAULT_TIME_ZONE;
  const utcBedTime = convertSleepTimeToUTCISO(bedTime, timeZone);
  const utcWakeTime = convertSleepTimeToUTCISO(wakeTime, timeZone, true);

  const sleepDuration = calculateSleepDurationMinutes(utcBedTime, utcWakeTime);
  const completedCount = calculateCompletedCount(ratings, sleepDuration);

  const changeRatingScore = (key: RatingScoreLabel, value: number) => {
    setRatings(prevState => {
      return { ...prevState, [key]: value };
    });
  };

  // 시간 0~11 표기로 변경, sleepTimeTickerConfig 변수 참고
  const changeHour = (
    setter: (value: SetStateAction<SleepTimeOfDay>) => void,
    value: number,
  ) => {
    if (value < 0) value = 11;
    if (value > 11) value = 0;

    setter(prevState => ({ ...prevState, hour: value }));
  };

  // 분 0~55 표기로 변경(단위 : +5분), sleepTimeTickerConfig 변수 참고
  const changeMinute = (
    setter: (value: SetStateAction<SleepTimeOfDay>) => void,
    value: number,
  ) => {
    if (value < 0) value = sleepTimeTickerConfig.minute;
    if (value > sleepTimeTickerConfig.minute) value = 0;

    setter(prevState => ({ ...prevState, minute: value }));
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
    sleepDuration,
    changeRatingScore,
    changeHour,
    changeMinute,
    changeDayOption,
    changeDaypart,

    // 시간 표기 관련 변수
    utcBedTime,
    utcWakeTime,
  };
}
