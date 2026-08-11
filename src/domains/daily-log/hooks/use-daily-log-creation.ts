import dayjs from 'dayjs';
import { Alert } from 'react-native';
import { dailyLogApi } from '../api';
import { DB_LOG_DATE_FORMAT, DEFAULT_TIME_ZONE } from '../constants/form';
import type { DailyLogFormValues, DailyLogSaveParams } from '../types/form';
import type { NumericMetricClientKey } from '../types/table';
import { isDefaultSleepTimeState } from '../utils/form';

export function useDailyLogCreation({
  ratings,
  sleepDuration,
  utcBedTime,
  utcWakeTime,
  bedTime,
  wakeTime,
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

    if (sleepDuration === 0) {
      Alert.alert('', '0시간으로 수면 기록을 저장하시겠습니까?', [
        {
          text: '확인',
          onPress: () => {
            proceedToNextStep();
          },
        },
        {
          text: '다시 설정',
          onPress: () => {
            return;
          },
        },
      ]);
      return;
    }

    proceedToNextStep();
  };

  const proceedToNextStep = () => {
    // 형식 변환
    const date = dayjs().format(DB_LOG_DATE_FORMAT);

    const options: DailyLogFormValues = {
      date,
      mood: ratings.mood,
      controlLevel: ratings.controlLevel,
      goalSatisfaction: ratings.goalSatisfaction,
      bedTime: utcBedTime,
      wakeTime: utcWakeTime,
      sleepQuality: ratings.sleepQuality,
      version: 1,
      timeZone: DEFAULT_TIME_ZONE,
    };

    // 미선택값 null 처리
    if (isDefaultSleepTimeState(bedTime)) {
      options.bedTime = null;
    }

    if (isDefaultSleepTimeState(wakeTime)) {
      options.wakeTime = null;
    }

    Object.keys(ratings).forEach(key => {
      if (
        (key as NumericMetricClientKey) &&
        !ratings[key as NumericMetricClientKey]
      ) {
        options[key as NumericMetricClientKey] = null;
      }
    });

    dailyLogApi.saveDailyLog(options);
  };

  return {
    handleSubmit,
  };
}
