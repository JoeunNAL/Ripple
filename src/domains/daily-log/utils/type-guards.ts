const TIME_KEYS = ['bedTime', 'wakeTime'] as const;
const RATING_KEYS = [
  'mood',
  'sleepQuality',
  'controlLevel',
  'goalSatisfaction',
] as const;

type TimeKey = (typeof TIME_KEYS)[number];
type RatingKey = (typeof RATING_KEYS)[number];

export const isTimeKey = (key: string): key is TimeKey => {
  return TIME_KEYS.includes(key as TimeKey);
};

export const isRatingKey = (key: string): key is RatingKey => {
  return RATING_KEYS.includes(key as RatingKey);
};
