import { getFormattedToday } from '@/utils/date';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect } from 'react';
import { Alert } from 'react-native';
import { DB_LOG_DATE_FORMAT, DEFAULT_TIME_ZONE } from '../constants/form';
import { loadLocalDailyLogForEdit } from '../repository';
import type { DailyLogSaveParams } from '../types/form';
import { useDailyLogForm } from './use-daily-log-form';

export function useDailyLogEditing({
  ratings,
  applyUtcToSleepTime,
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
    setRatings,
    bedTime,
    wakeTime,
    completedCount,
    changeDayOption,
    changeHour,
    changeMinute,
    changeDaypart,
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

  const getLogForEdit = useCallback(async () => {
    const today = getFormattedToday(DB_LOG_DATE_FORMAT, DEFAULT_TIME_ZONE);

    const result = await loadLocalDailyLogForEdit({
      startDate: today,
    });

    if (!result) {
      throw Error('로컬 데이터 로드 오류 발생');
    }

    const todayDailyLog = result.daily_logs[0];

    if (!todayDailyLog) {
      Alert.alert('접근 오류', '저장된 정보가 없습니다.', [
        {
          text: '기록하러 가기',
          onPress: () => {
            // TODO: 조회하는 날짜의 생성페이지로 전환
          },
        },
      ]);
    }

    const userTimezone = todayDailyLog.timezone;
    const todayMetrics = todayDailyLog.metrics;

    todayMetrics?.forEach(metric => {
      switch (metric.metric_id) {
        // metricConfigs의 id 참고
        case 1: {
          changeRatingScore!('mood', metric.value_number!);

          // CHECK:
          if (metric.value_number!) {
            console.log('필수값 누락 metric 정보', metric);
          }
        }
        case 2: {
          changeRatingScore!('sleepQuality', metric.value_number);
        }
        case 3: {
          // 기상시간
          applyUtcToSleepTime!({
            type: 'wake',
            utcTimeValue: metric.value_string || '',
            targetDate: today,
            userTimezone,
          });

          break;
        }
        case 4: {
          // 취침시간
          applyUtcToSleepTime!({
            type: 'bed',
            utcTimeValue: metric.value_string || '',
            targetDate: today,
            userTimezone,
          });

          break;
        }
        case 6: {
          changeRatingScore!('controlLevel', metric.value_number);
        }
        case 7: {
          changeRatingScore!('goalSatisfaction', metric.value_number);
        }
        default: {
          // CHECK:
          console.log('수정페이지 조회 완료 목록', metric.metric_name);
        }
      }
    });
  }, [changeRatingScore, applyUtcToSleepTime]);

  useEffect(() => {
    getLogForEdit();
  }, [getLogForEdit]);

  return {
    handleSubmit,
  };
}
