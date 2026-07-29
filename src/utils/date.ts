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
