import {
  DEFAULT_TIME_ZONE,
  YESTERDAY_KOREAN_TEXT,
} from '@/domains/daily-log/constants/form';
import type { ConvertSleepTimeParams } from '@/domains/daily-log/types/form';
import { FormRatings } from '@/domains/daily-log/types/form';
import { convertTo24Hour } from '@/utils/formater';
import dayjs from 'dayjs';

// 오늘 진행률 조회 페이지에서 작성된 평가 항목 수 계산
export function calculateCompletedCount(
  ratings: FormRatings,
  sleepDuration: number,
): number {
  const ratingsCount = Object.values(ratings).filter(
    score => typeof score === 'number' && score > 0,
  ).length;

  const isSleepDurationValid = sleepDuration >= 0 ? 1 : 0;

  return ratingsCount + isSleepDurationValid;
}

// 취침 시간과 기상 시간을 입력받아 수면 시간을 분(minute) 단위로 반환
export function calculateSleepDurationMinutes(
  utcBedTime: string,
  utcWakeTime: string,
): number {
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
}: ConvertSleepTimeParams): string {
  const { dayOption, hour, minute, daypart } = sleepTime;

  const tz = userTimezone || DEFAULT_TIME_ZONE; // 기본값 서울

  // 사용기기의 Local의 특정 날 00:00:00(시간)으로 초기화
  let baseDate = userLocalDate
    ? dayjs.tz(userLocalDate, tz).startOf('day')
    : dayjs().tz(tz).startOf('day');

  // 날짜 확정
  if (!timeOnly && dayOption === YESTERDAY_KOREAN_TEXT) {
    baseDate = baseDate.subtract(1, 'day');
  }

  return baseDate
    .hour(convertTo24Hour(hour, daypart))
    .minute(minute)
    .second(0)
    .millisecond(0)
    .utc()
    .format();
}

// 취침/기상시간을 'YYYY-MM-DD HH:mm'으로 표기 변경
// UTC ISO -> 사용자 기기의 로컬 타임
export function convertUTCTimeToSleepTimePreview(utcTime: string): string {
  let targetDate = dayjs(utcTime).tz(DEFAULT_TIME_ZONE);

  return targetDate.format('YYYY.MM.DD HH:mm');
}

// 분 단위의 수면 시간을 입력받아 "X시간 Y분" 형태의 문자열로 반환
export function formatSleepDuration(sleepDurationMinutes?: number): string {
  if (
    sleepDurationMinutes === undefined ||
    sleepDurationMinutes === null ||
    Number.isNaN(sleepDurationMinutes)
  ) {
    return '0시간 0분';
  }

  const isPositive = sleepDurationMinutes >= 0 ? '' : '-';
  const positiveDuration = Math.abs(sleepDurationMinutes);
  const hours = Math.floor(positiveDuration / 60);
  const minutes = positiveDuration % 60;

  return `${isPositive} ${hours}시간 ${minutes}분`;
}
