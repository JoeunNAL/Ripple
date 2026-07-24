import {
  AM_TEXT,
  PM_TEXT,
  TODAY_KOREAN_TEXT,
  YESTERDAY_KOREAN_TEXT,
} from '../constants/form';

export type RecordPageMode = 'new' | 'edit';

export type DayOption = typeof YESTERDAY_KOREAN_TEXT | typeof TODAY_KOREAN_TEXT;
export type Daypart = typeof AM_TEXT | typeof PM_TEXT;

export interface TimeOfDay {
  hour: number;
  minute: number;
}

export interface SleepTimeOfDay extends TimeOfDay {
  dayOption: DayOption;
  daypart: Daypart;
}

export interface DailyLogFormValues {
  date: string; // '2024-06-01'
  mood: number;
  controlLevel: number;
  goalSatisfaction: number;
  bedTime: string; // '2026-05-17T23:30:00Z' UTC ISO 8601 형식
  wakeTime: string; // '2026-05-17T23:30:00Z' UTC ISO 8601 형식
  sleepQuality: number;
  // deviceId: string;
  version: number;
  timeZone: string;
}
