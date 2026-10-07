import { initialSleepTimeState } from '@/domains/daily-log/constants/form';
import { SleepTimeOfDay } from '@/domains/daily-log/types/form';

export const isDefaultSleepTimeState = (obj: SleepTimeOfDay) => {
  const keys = Object.keys(initialSleepTimeState) as (keyof SleepTimeOfDay)[];

  return keys.every(key => obj[key] === initialSleepTimeState[key]);
};
