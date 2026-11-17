import { dailyLogApi } from '@/domains/daily-log/api';
import {
  DB_LOG_DATE_FORMAT,
  DEFAULT_TIME_ZONE,
  initialFormRecode,
  initialSleepTimeState,
} from '@/domains/daily-log/constants/form';
import type {
  DailyLogSaveParams,
  InitialFormRecode,
  UpdateGroup,
} from '@/domains/daily-log/types/form';
import {
  isNonRatingKey,
  isRatingKey,
} from '@/domains/daily-log/utils/type-guards';
import { validateDailyLogSubmission } from '@/domains/daily-log/utils/submit-validation';
import dayjs from 'dayjs';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef } from 'react';

export function useDailyLogEditing({
  ratings,
  sleepDuration,
  applyUtcToSleepTime,
  utcBedTime,
  utcWakeTime,
  setBedTime,
  setWakeTime,
  changeRatingScore,
}: DailyLogSaveParams) {
  const router = useRouter();
  const { date } = useLocalSearchParams<{ date: string }>();
  const initialRecodeValue = useRef<InitialFormRecode>(
    structuredClone(initialFormRecode),
  );

  const timezone = DEFAULT_TIME_ZONE;
  const userLocalDate = date ?? dayjs().format(DB_LOG_DATE_FORMAT);

  const handleSubmit = () => {
    validateDailyLogSubmission({
      mood: ratings.mood,
      hasExistingMood: !!initialRecodeValue.current.mood,
      sleepDuration,
      onSubmit: proceedToNextStep,
    });
  };

  const proceedToNextStep = () => {
    const grouping: UpdateGroup = {
      update: {},
      insert: {},
    };

    (
      Object.keys(initialRecodeValue.current) as (keyof InitialFormRecode)[]
    ).forEach(key => {
      if (isRatingKey(key) && !ratings[key]) {
        // rating 값이 없는 경우
        return;
      } else if (
        isRatingKey(key) &&
        ratings[key] !== initialRecodeValue.current[key]
      ) {
        // ratings에 속하는 값
        if (!initialRecodeValue.current[key]) {
          // 추가된 경우
          grouping.insert[key] = ratings[key];
        } else {
          // 수정된 경우
          grouping.update[key] = ratings[key];
        }
      } else if (
        isNonRatingKey(key) &&
        key === 'utcBedTime' &&
        !!utcBedTime &&
        utcBedTime !== initialRecodeValue.current.utcBedTime
      ) {
        if (!initialRecodeValue.current[key]) {
          grouping.insert.bedTime = utcBedTime;
        } else {
          grouping.update.bedTime = utcBedTime;
        }
      } else if (
        isNonRatingKey(key) &&
        key === 'utcWakeTime' &&
        !!utcWakeTime &&
        utcWakeTime !== initialRecodeValue.current.utcWakeTime
      ) {
        if (!initialRecodeValue.current[key]) {
          grouping.insert.wakeTime = utcWakeTime;
        } else {
          grouping.update.wakeTime = utcWakeTime;
        }
      }
    });

    dailyLogApi.updateDailyLog({
      data: grouping,
      date: date,
      onSuccess: () => router.replace('/'),
    });
  };

  const resetBedTime = () => {
    const recodeValue = initialRecodeValue.current.utcBedTime;

    if (recodeValue) {
      applyUtcToSleepTime?.({
        type: 'bed',
        recodeValue,
        targetDate: userLocalDate,
      });
    } else {
      setBedTime({ ...initialSleepTimeState });
    }
  };

  const resetWakeTime = () => {
    const recodeValue = initialRecodeValue.current.utcWakeTime;

    if (recodeValue) {
      applyUtcToSleepTime?.({
        type: 'wake',
        recodeValue,
        targetDate: userLocalDate,
      });
    } else {
      setWakeTime({ ...initialSleepTimeState });
    }
  };

  const getLogForEdit = useCallback(
    async (targetDate: string) => {
      // loadTodayDailyLog
      const todayDailyLog = await dailyLogApi.loadTodayDailyLog(targetDate);

      if (todayDailyLog) {
        // const userTimezone = todayDailyLog.timezone;
        const todayMetrics = todayDailyLog.metrics;

        todayMetrics?.forEach(metric => {
          // console.log(
          //   '---로드메트릭확인',
          //   metric.metric_name,
          //   metric.value_number,
          // );

          switch (metric.metric_id) {
            // metricConfigs의 id 참고
            case 1: {
              // 필수값
              changeRatingScore!('mood', metric.value_number!);
              initialRecodeValue.current['mood'] = metric.value_number || null;

              break;
            }
            case 2: {
              changeRatingScore!('sleepQuality', metric.value_number);
              initialRecodeValue.current['sleepQuality'] =
                metric.value_number || null;

              break;
            }
            case 3: {
              // 기상시간
              applyUtcToSleepTime!({
                type: 'wake',
                recodeValue: metric.value_string || '',
                targetDate,
                // userTimezone,
              });
              initialRecodeValue.current['utcWakeTime'] =
                metric.value_string || null;

              break;
            }
            case 4: {
              // 취침시간
              applyUtcToSleepTime!({
                type: 'bed',
                recodeValue: metric.value_string || '',
                targetDate,
                // userTimezone,
              });
              initialRecodeValue.current['utcBedTime'] =
                metric.value_string || null;

              break;
            }
            case 6: {
              changeRatingScore!('controlLevel', metric.value_number);
              initialRecodeValue.current['controlLevel'] =
                metric.value_number || null;

              break;
            }
            case 7: {
              changeRatingScore!('goalSatisfaction', metric.value_number);
              initialRecodeValue.current['goalSatisfaction'] =
                metric.value_number || null;

              break;
            }
          }
        });
      }
    },
    [changeRatingScore, applyUtcToSleepTime],
  );

  useEffect(() => {
    console.log('수정 로드 파람 date:', date);
    getLogForEdit(userLocalDate);
  }, [getLogForEdit, userLocalDate, date]);

  return {
    handleSubmit,
    resetBedTime,
    resetWakeTime,
  };
}
