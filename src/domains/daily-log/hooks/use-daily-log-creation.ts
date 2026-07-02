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
export function convertSleepTimeToUTCISO(
  sleepTime: SleepTimeOfDay,
  userTimeZone?: string,
): string {
  const { dayOption, hour, minute, daypart } = sleepTime;

  const tz = userTimeZone || defaultTimeZone; // 기본값 서울

  // 특정 날의 00:00:00(시간)으로 초기화
  let targetDate = dayjs().tz(tz).startOf('day');

  // 날짜 확정
  if (dayOption === yesterdayText) {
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

// 로컬 시간 YYYY-MM-DD HH:mm 24시간 표기 형식으로 반환
export function convertSleepTimePreview(sleepTime: SleepTimeOfDay): string {
  // 특정 날의 00:00:00(시간)으로 초기화
  let targetDate = dayjs().tz(defaultTimeZone).startOf('day');

  // 날짜 확정
  if (sleepTime.dayOption === yesterdayText) {
    targetDate = targetDate.subtract(1, 'day');
  }

  return targetDate
    .hour(convertTo24Hour(sleepTime.hour, sleepTime.daypart))
    .minute(sleepTime.minute)
    .second(0)
    .millisecond(0)
    .tz(defaultTimeZone)
    .format('YYYY.MM.DD HH:mm');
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

  const completedCount = useMemo(() => {
    let count = 0;

    if (ratings.mood > 0) count++;
    if (ratings.sleepQuality > 0) count++;
    if (ratings.control > 0) count++;
    if (ratings.goalSatisfaction > 0) count++;

    if (bedTime.hour >= 0 && bedTime.minute >= 0) count++;
    if (wakeTime.hour >= 0 && wakeTime.minute >= 0) count++;

    return count;
  }, [ratings, bedTime, wakeTime]);

  const sleepDuration = useMemo(() => {
    // TODO: bedTime, wakeTime을 기반으로 수면시간 계산
    // const start = bedTime.hour * 60 + bedTime.minute;
    // let end = wakeTime.hour * 60 + wakeTime.minute;

    // if (end <= start) {
    //   end += 24 * 60;
    // }

    // const diff = end - start;
    // const hoursCount = Math.floor(diff / 60);
    // const minutesCount = diff % 60;

    // return `${hoursCount}시간 ${minutesCount}분`;
    return '7시간 30분';
  }, [bedTime, wakeTime]);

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

    // 형식 변환
    // TODO: 서버 추가할 때 사용자, 디바이스 id, 타임존 추출
    const deviceId = '';
    const timeZone = defaultTimeZone;
    const date = dayjs().format('YYYY-MM-DD');
    const utcBedTime = convertSleepTimeToUTCISO(bedTime, timeZone);
    const utcWakeTime = convertSleepTimeToUTCISO(wakeTime, timeZone);

    dailyLogApi.saveDailyLog({
      date,
      moodScore: ratings.mood,
      controlScale: ratings.control,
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
  };
}
