import { getFormattedToday } from '@/utils/date';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { Alert } from 'react-native';
import { DB_LOG_DATE_FORMAT, DEFAULT_TIME_ZONE } from '../constants/form';
import { loadLocalDailyLogForEdit } from '../repository';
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

  const handleSubmit = () => {
    // console.log('Submitting daily entry with data:', {
    //   ratings,
    //   bedTime,
    //   wakeTime,
    // });

    Alert.alert('기록 수정', '기존 데이터가 변경됩니다. 계속하시겠어요?', [
      { text: '취소', style: 'cancel' },
      {
        text: '수정',
        onPress: () => {
          Alert.alert('수정 완료', '오늘 기록이 수정되었습니다.');

          // TODO: 홈화면으로 리다이렉트
          // router.replace('/');
        },
      },
    ]);
  };

  const loadTodayLogs = async () => {
    const result = await loadLocalDailyLogForEdit({
      startDate: getFormattedToday(DB_LOG_DATE_FORMAT, DEFAULT_TIME_ZONE),
      endDate: '2026-07-30',
    });

    console.log('---', result?.daily_logs);
  };

  useEffect(() => {
    loadTodayLogs();
  }, []);

  return {
    handleSubmit,
  };
}
