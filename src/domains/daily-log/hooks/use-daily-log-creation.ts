import dayjs from 'dayjs';
import { Alert } from 'react-native';
import { dailyLogApi } from '../api';
import { DB_LOG_DATE_FORMAT, DEFAULT_TIME_ZONE } from '../constants/form';
import type { DailyLogSaveParams } from '../types/form';

export function useDailyLogCreation({
  ratings,
  sleepDuration,
  utcBedTime,
  utcWakeTime,
}: DailyLogSaveParams) {
  const handleSubmit = () => {
    // 필수값 체크
    if (ratings.mood === 0) {
      Alert.alert('', '오늘의 기분을 선택해주세요.', [
        {
          text: '확인',
        },
      ]);
      return;
    }

    // 수면시간 오류 체크
    if (sleepDuration < 0) {
      Alert.alert('', '수면시간을 다시 선택해주세요.', [
        {
          text: '확인',
        },
      ]);
      return;
    }

    // 형식 변환
    const date = dayjs().format(DB_LOG_DATE_FORMAT);

    dailyLogApi.saveDailyLog({
      date,
      mood: ratings.mood,
      controlLevel: ratings.controlLevel,
      goalSatisfaction: ratings.goalSatisfaction,
      bedTime: utcBedTime,
      wakeTime: utcWakeTime,
      sleepQuality: ratings.sleepQuality,
      version: 1,
      timeZone: DEFAULT_TIME_ZONE,
    });
  };

  return {
    handleSubmit,
  };
}
