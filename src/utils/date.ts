import { DEFAULT_TIME_ZONE } from '@/domains/daily-log/constants/form';
import dayjs from 'dayjs';

export function getFormattedToday(
  format: string,
  timezone = DEFAULT_TIME_ZONE,
) {
  return dayjs().tz(timezone).format(format);
}

export function getNextDay(date: string, format: string) {
  return dayjs(date).add(1, 'day').format(format);
}

export function isSameDayAs(date1: dayjs.Dayjs, date2: dayjs.Dayjs) {
  return date1.isSame(date2, 'day');
  // return dayjs(date1).isSame(dayjs(date2));
}
