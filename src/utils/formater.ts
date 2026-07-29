import { PM_TEXT } from '@/domains/daily-log/constants/form';
import type { Daypart } from '@/domains/daily-log/types/form';

// 숫자

// 숫자 N자리로 변환(예: 5 -> "05")
export function formatToDigits(num: number, digits: number) {
  return String(num).padStart(digits, '0');
}

// 시간

// AM 00:00 -> 밤 자정(하루의 시작), PM 00:00 -> 낮 12시
export function convertTo24Hour(hour: number, daypart: Daypart): number {
  return daypart === PM_TEXT ? hour + 12 : hour;
}
