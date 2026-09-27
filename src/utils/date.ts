import dayjs from 'dayjs';

export function getNextDay(date: string, format: string) {
  return dayjs(date).add(1, 'day').format(format);
}

export function isSameDayAs(date1: dayjs.Dayjs, date2: dayjs.Dayjs) {
  return date1.isSame(date2, 'day');
  // return dayjs(date1).isSame(dayjs(date2));
}

// 한글 요일로 반환(예시: '월', '토')
export function getKoreanDayOfWeek(baseDate: string, offsetDays: number) {
  return dayjs(baseDate).add(offsetDays, 'day').format('ddd');
}

export function getWeeklyStartDate(endDate: string, format: string) {
  return dayjs(endDate).subtract(6, 'day').format(format);
}
