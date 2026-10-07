import {
  AM_TEXT,
  PM_TEXT,
  TODAY_KOREAN_TEXT,
  YESTERDAY_KOREAN_TEXT,
} from '@/domains/daily-log/constants/form';
import { RATING_KEYS, TIME_KEYS } from '@/domains/daily-log/utils/type-guards';
import type { Dispatch, SetStateAction } from 'react';

export type Nullable<T> = T | null;

export type RecordPageMode = 'new' | 'edit';

export type RatingScoreLabel = keyof FormRatings;
export type NonRatingFieldKey = keyof NonRatingFields;

export type DayOption = typeof YESTERDAY_KOREAN_TEXT | typeof TODAY_KOREAN_TEXT;
export type Daypart = typeof AM_TEXT | typeof PM_TEXT;

export type TimeKey = (typeof TIME_KEYS)[number];
export type RatingKey = (typeof RATING_KEYS)[number];

export type NonRatingFields = Omit<InitialFormRecode, keyof FormRatings>;

export type BaseSleepTime = Omit<SleepTimeOfDay, 'dayOption'>;

export interface TimeOfDay {
  hour: Nullable<number>;
  minute: Nullable<number>;
}

export interface SleepTimeOfDay extends TimeOfDay {
  dayOption: DayOption;
  daypart: Daypart;
}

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

export interface InitialFormRecode extends FormRatings {
  utcBedTime: Nullable<string>;
  utcWakeTime: Nullable<string>;
}

export interface UpdateGroupItem {
  mood?: number;
  sleepQuality?: number;
  controlLevel?: number;
  goalSatisfaction?: number;
  bedTime?: string; // '2026-05-17T23:30:00Z' UTC ISO 8601 형식
  wakeTime?: string; // '2026-05-17T23:30:00Z' UTC ISO 8601 형식
}

export interface UpdateGroup {
  update: UpdateGroupItem;
  insert: UpdateGroupItem;
}

export interface DailyLogRangeQueryParams {
  startDate: string;
  endDate?: string;
  timezone?: string;
}

export interface DailyLogAnalysisQueryParams extends Omit<
  DailyLogRangeQueryParams,
  'endDate'
> {
  endDate: string;
}

export interface SetSleepTimeParams {
  type: 'bed' | 'wake';
  recodeValue: string;
  targetDate: string;
  // userTimezone: string;
}

export interface DailyLogSaveParams {
  ratings: { [key in RatingScoreLabel]: number };
  sleepDuration: Nullable<number>;
  utcBedTime: Nullable<string>;
  utcWakeTime: Nullable<string>;
  bedTime: SleepTimeOfDay;
  wakeTime: SleepTimeOfDay;
  setBedTime: Dispatch<SetStateAction<SleepTimeOfDay>>;
  setWakeTime: Dispatch<SetStateAction<SleepTimeOfDay>>;
  changeRatingScore?: (key: RatingScoreLabel, value: Nullable<number>) => void;
  applyUtcToSleepTime?: (params: SetSleepTimeParams) => void;
}

export interface ConvertSleepTimeParams {
  sleepTime: SleepTimeOfDay;
  userLocalDate: string;
  timeOnly?: boolean;
  userTimezone?: string;
}

export interface GetFormattedDayParams {
  format: string;
  timezone?: string;
  targetDate?: string;
}
