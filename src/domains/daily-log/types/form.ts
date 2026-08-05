import {
  AM_TEXT,
  PM_TEXT,
  TODAY_KOREAN_TEXT,
  YESTERDAY_KOREAN_TEXT,
} from '../constants/form';

export type RecordPageMode = 'new' | 'edit';
export type RatingScoreLabel = keyof FormRatings;
export type DayOption = typeof YESTERDAY_KOREAN_TEXT | typeof TODAY_KOREAN_TEXT;
export type Daypart = typeof AM_TEXT | typeof PM_TEXT;

export type Nullable<T> = T | null;

export type FormRatingKeys = keyof FormRatings;

export interface TimeOfDay {
  hour: number;
  minute: number;
}

export interface SleepTimeOfDay extends TimeOfDay {
  dayOption: DayOption;
  daypart: Daypart;
}

export interface BaseSleepTime extends Omit<SleepTimeOfDay, 'dayOption'> {}

export interface FormRatings {
  mood: Nullable<number>;
  sleepQuality: Nullable<number>;
  controlLevel: Nullable<number>;
  goalSatisfaction: Nullable<number>;
}

export interface DailyLogFormValues extends FormRatings {
  date: string; // '2024-06-01'
  bedTime: Nullable<string>; // '2026-05-17T23:30:00Z' UTC ISO 8601 형식
  wakeTime: Nullable<string>; // '2026-05-17T23:30:00Z' UTC ISO 8601 형식
  // deviceId: string;
  version: number;
  timeZone: string;
}

export interface DailyLogRangeQueryParams {
  startDate: string;
  endDate?: string;
  timezone?: string;
}

export interface SetSleepTimeParams {
  type: 'bed' | 'wake';
  utcTimeValue: string;
  targetDate: string;
  userTimezone: string;
}

export interface DailyLogSaveParams {
  ratings: { [key in RatingScoreLabel]: number };
  sleepDuration: number;
  utcBedTime: string;
  utcWakeTime: string;
  bedTime?: SleepTimeOfDay;
  wakeTime?: SleepTimeOfDay;
  changeRatingScore?: (key: RatingScoreLabel, value: Nullable<number>) => void;
  applyUtcToSleepTime?: (params: SetSleepTimeParams) => void;
}
