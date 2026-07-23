import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { SetStateAction, useMemo, useState } from 'react';
import { Alert } from 'react-native';
import { dailyLogApi } from '../api';

/** 상수 */
export const yesterdayText = '어제';
export const todayText = '오늘';
export const amText = 'AM';
export const pmText = 'PM';
export const defaultTimeZone = 'Asia/Seoul';

export const dbLogDateFormat = 'YYYY-MM-DD';

export const sleepTimeTickerConfig = {
  hour: 11,
  minute: 55,
  gap: 5,
};

/** 타입 */
export type DayOption = typeof yesterdayText | typeof todayText;
export type Daypart = typeof amText | typeof pmText;

export interface TimeOfDay {
  hour: number; // 0 ~ 11
  minute: number; // 0 ~ 59
}

export interface SleepTimeOfDay extends TimeOfDay {
  dayOption: DayOption;
  daypart: Daypart;
}

export const initialSleepTimeState: SleepTimeOfDay = {
  dayOption: yesterdayText,
  hour: 0,
  minute: 0,
  daypart: pmText,
};

dayjs.extend(utc);
dayjs.extend(timezone);

// am/pm -> 24시간 표기로 변경
export function convertTo24Hour(hour: number, daypart: Daypart): number {
  /**
   * PM 00:00 -> 낮 12시
   * AM 00:00 -> 밤 자정(하루의 시작)
   */
  return daypart === pmText ? hour + 12 : hour;
}

// UTC ISO 8601 형식(YYYY-MM-DDTHH:mm:ssZ)으로 변경
// 사용자 기기의 로컬 타임 -> UTC ISO
export function convertSleepTimeToUTCISO(
  sleepTime: SleepTimeOfDay,
  userTimeZone?: string,
  timeOnly = false,
): string {
  const { dayOption, hour, minute, daypart } = sleepTime;

  const tz = userTimeZone || defaultTimeZone; // 기본값 서울

  // 사용기기의 Local의 특정 날 00:00:00(시간)으로 초기화
  let targetDate = dayjs().tz(tz).startOf('day');

  // 날짜 확정
  if (!timeOnly && dayOption === yesterdayText) {
    targetDate = targetDate.subtract(1, 'day');
  }

  return targetDate
    .hour(convertTo24Hour(hour, daypart))
    .minute(minute)
    .second(0)
    .millisecond(0)
    .utc()
    .format();
}

export function useDailyLogCreation() {
  const [ratings, setRatings] = useState({
    mood: 0,
    sleepQuality: 0,
    control: 0,
    goalSatisfaction: 0,
  });
  const [bedTime, setBedTime] = useState(initialSleepTimeState);
  const [wakeTime, setWakeTime] = useState(initialSleepTimeState);

  const timeZone = defaultTimeZone;
  const utcBedTime = convertSleepTimeToUTCISO(bedTime, timeZone);
  const utcWakeTime = convertSleepTimeToUTCISO(wakeTime, timeZone, true);

  const sleepDuration = useMemo(() => {
    const start = dayjs(utcBedTime);
    const end = dayjs(utcWakeTime);

    return end.diff(start, 'minute');
  }, [utcBedTime, utcWakeTime]);

  const completedCount = useMemo(() => {
    let count = 0;

    if (ratings.mood > 0) count++;
    if (ratings.sleepQuality > 0) count++;
    if (ratings.control > 0) count++;
    if (ratings.goalSatisfaction > 0) count++;
    if (sleepDuration >= 0) count++;

    return count;
  }, [ratings, sleepDuration]);

  const setRating = (key: keyof typeof ratings, value: number) => {
    setRatings(prevState => ({ ...prevState, [key]: value }));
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

  const handleSubmit = () => {
    // 필수값 체크
    if (ratings.mood === 0) {
      Alert.alert('', '오늘의 기분을 선택해주세요.', [
        {
          text: '확인',
        },
      ]);
      return;
    }

    // 수면시간 오류 체크
    if (sleepDuration < 0) {
      Alert.alert('', '수면시간을 다시 선택해주세요.', [
        {
          text: '확인',
        },
      ]);
      return;
    }

    // 형식 변환
    const date = dayjs().format(dbLogDateFormat);

    dailyLogApi.saveDailyLog({
      date,
      mood: ratings.mood,
      controlLevel: ratings.control,
      goalSatisfaction: ratings.goalSatisfaction,
      bedTime: utcBedTime,
      wakeTime: utcWakeTime,
      sleepQuality: ratings.sleepQuality,
      // deviceId,
      version: 1,
      timeZone,
    });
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
    setRating,
    changeHour,
    changeMinute,
    changeDayOption,
    changeDaypart,
    handleSubmit,

    // 시간 표기 관련 변수
    utcBedTime,
    utcWakeTime,
    convertSleepTimeToUTCISO,
  };
}
