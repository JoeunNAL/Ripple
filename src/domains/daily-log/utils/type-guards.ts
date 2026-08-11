import { NonRatingFieldKey, RatingKey, TimeKey } from '../types/form';

// 타입가드를 위한 상수
export const TIME_KEYS = ['bedTime', 'wakeTime'] as const;
export const RATING_KEYS = [
  'mood',
  'sleepQuality',
  'controlLevel',
  'goalSatisfaction',
] as const;

const NON_RATING_KEY_SET = new Set<string>([
  'sleepDuration',
  'utcBedTime',
  'utcWakeTime',
]);

export const isTimeKey = (key: string): key is TimeKey => {
  return TIME_KEYS.includes(key as TimeKey);
};

export const isRatingKey = (key: string): key is RatingKey => {
  return RATING_KEYS.includes(key as RatingKey);
};

export const isNonRatingKey = (key: string): key is NonRatingFieldKey => {
  return NON_RATING_KEY_SET.has(key);
};
