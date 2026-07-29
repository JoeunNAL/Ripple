import { useLocalSearchParams, useRouter } from 'expo-router';
import type { DailyLogSaveParams } from '../types/form';
import { useDailyLogForm } from './use-daily-log-form';

export function useDailyLogEditing({
  ratings,
  sleepDuration,
  utcBedTime,
  utcWakeTime,
  changeRatingScore,
}: DailyLogSaveParams) {
  const { id } = useLocalSearchParams();

  console.log('수정페이지 아이디', id);
  const router = useRouter();

  const {
    // TODO: 반환값 아닌것 제거
    // ratings,
    setRatings,
    bedTime,
    setBedTime,
    wakeTime,
    setWakeTime,
    completedCount,
    // sleepDuration,
    // setRating,
    changeDayOption,
    changeHour,
    changeMinute,
    changeDaypart,
    // utcBedTime,
    // utcWakeTime,
  } = useDailyLogForm();

  const handleSubmit = () => {};

  return {
    handleSubmit,
  };
}
