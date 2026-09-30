import { initialSleepTimeState } from '@/domains/daily-log/constants/form';
import { SleepTimeOfDay } from '@/domains/daily-log/types/form';

export const isDefaultSleepTimeState = (객체: SleepTimeOfDay) => {
  const keys = Object.keys(initialSleepTimeState) as (keyof SleepTimeOfDay)[];

  return keys.every(key => 객체[key] === initialSleepTimeState[key]);
};
