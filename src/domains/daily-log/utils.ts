import {
  DEFAULT_TIME_ZONE,
  YESTERDAY_KOREAN_TEXT,
} from '@/domains/daily-log/constants/form';
import type {
  ConvertSleepTimeParams,
  Nullable,
} from '@/domains/daily-log/types/form';
import { FormRatings } from '@/domains/daily-log/types/form';
import { convertTo24Hour, formatToDigits } from '@/utils/formater';
import dayjs from 'dayjs';

// 오늘 진행률 조회 페이지에서 작성된 평가 항목 수 계산
export function calculateCompletedCount(
  ratings: FormRatings,
  sleepDuration: Nullable<number>,
): number {
  // TODO: 5점 척도 4개와 기상,취침시간 별도로 계산하도록 변경 필요
  const ratingsCount = Object.values(ratings).filter(
    score => typeof score === 'number' && score > 0,
  ).length;

  const isSleepDurationValid =
    sleepDuration !== null && sleepDuration >= 0 ? 1 : 0;

  return ratingsCount + isSleepDurationValid;
}

// 취침 시간과 기상 시간을 입력받아 수면 시간을 분(minute) 단위로 반환
export function calculateSleepDurationMinutes(
  utcBedTime: Nullable<string>,
  utcWakeTime: Nullable<string>,
): Nullable<number> {
  if (utcBedTime === null || utcWakeTime === null) return null;

  const start = dayjs(utcBedTime);
  const end = dayjs(utcWakeTime);

  // 유효하지 않은 날짜 형태일 때 처리
  if (!start.isValid() || !end.isValid()) return 0;

  return end.diff(start, 'minute');
}

// sleep-time-picker의 상태값을 UTC ISO 8601 형식(YYYY-MM-DDTHH:mm:ssZ)으로 변경
// 사용자 기기의 로컬 타임 -> UTC ISO
export function convertSleepTimeToUTCISO({
  sleepTime,
  userLocalDate, // YYYY-MM-DD 형태의 문자열(DB_LOG_DATE_FORMAT 변수와 동일한 형태)
  timeOnly = false,
  userTimezone,
}: ConvertSleepTimeParams): Nullable<string> {
  const { dayOption, hour, minute, daypart } = sleepTime;
  const tz = userTimezone || DEFAULT_TIME_ZONE; // 기본값 서울

  if (hour === null || minute === null) return null;

  const date = userLocalDate ?? dayjs().format('YYYY-MM-DD');

  // 초(:00)와 타임존 오프셋(+09:00)까지 완성된 ISO 8601 문자열 생성
  const hour24 = convertTo24Hour(hour ?? 0, daypart);
  const formattedHour = formatToDigits(hour24, 2);
  const formattedMinute = formatToDigits(minute ?? 0, 2);

  const isoString = `${date}T${formattedHour}:${formattedMinute}:00+09:00`;

  // dayjs 생성자에 직접 전달 후 tz 설정
  const baseLogDateTime = dayjs(isoString);

  const finalLogDateTime =
    !timeOnly && dayOption === YESTERDAY_KOREAN_TEXT
      ? baseLogDateTime.subtract(1, 'day')
      : baseLogDateTime;

  return finalLogDateTime.utc().format('YYYY-MM-DDTHH:mm:ss[Z]');
}

// 취침/기상시간을 'YYYY-MM-DD HH:mm'으로 표기 변경
// UTC ISO -> 사용자 기기의 로컬 타임
export function convertUTCTimeToSleepTimePreview(
  utcTime: Nullable<string>,
  displayDate: string,
): string {
  if (utcTime === null) {
    return `${dayjs(displayDate).format('YYYY.MM.DD')} -- : --`;
  }

  const targetDate = dayjs.utc(utcTime).utcOffset(540);

  return targetDate.format('YYYY.MM.DD HH:mm');
}

// 분 단위의 수면 시간을 입력받아 "X시간 Y분" 형태의 문자열로 반환
export function formatSleepDuration(
  sleepDurationMinutes: Nullable<number>,
): string | undefined {
  if (sleepDurationMinutes === null || Number.isNaN(sleepDurationMinutes)) {
    return;
  }

  const isPositive = sleepDurationMinutes >= 0 ? '' : '-';
  const positiveDuration = Math.abs(sleepDurationMinutes);
  const hours = Math.floor(positiveDuration / 60);
  const minutes = positiveDuration % 60;

  return `${isPositive} ${hours}시간 ${minutes}분`;
}
