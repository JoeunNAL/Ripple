import dayjs from 'dayjs';
import { useCallback, useEffect, useRef } from 'react';
import { Alert } from 'react-native';
// import { dailyLogApi } from '../api';
import {
  DB_LOG_DATE_FORMAT,
  DEFAULT_TIME_ZONE,
  initialFormRecode,
  initialSleepTimeState,
} from '../constants/form';
import { loadLocalDailyLogForEdit } from '../repository';
import type {
  DailyLogSaveParams,
  InitialFormRecode,
  UpdateGroup,
} from '../types/form';
import { convertSleepTimeToUTCISO } from '../utils';
import { isNonRatingKey, isRatingKey } from '../utils/type-guards';

export function useDailyLogEditing({
  ratings,
  applyUtcToSleepTime,
  utcBedTime,
  utcWakeTime,
  changeRatingScore,
  date,
}: DailyLogSaveParams) {
  const initialRecodeValue = useRef<InitialFormRecode>(initialFormRecode);

  const handleSubmit = () => {
    const grouping: UpdateGroup = {
      update: {},
      insert: {},
    };

    const timezone = DEFAULT_TIME_ZONE;
    const initialUTCBedTime = convertSleepTimeToUTCISO({
      sleepTime: initialSleepTimeState,
      userLocalDate: date || dayjs.tz().format(DB_LOG_DATE_FORMAT),
      userTimezone: timezone,
    });
    const initialUTCWakeTime = convertSleepTimeToUTCISO({
      sleepTime: initialSleepTimeState,
      userLocalDate: date || dayjs.tz().format(DB_LOG_DATE_FORMAT),
      userTimezone: timezone,
      timeOnly: true,
    });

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
        if (!initialRecodeValue.current[key]) {
          // ratings에 속하는 값이 추가된 경우
          grouping.insert[key] = ratings[key];
        } else {
          // ratings에 속하는 값이 수정된 경우
          grouping.update[key] = ratings[key];
        }
      } else if (
        isNonRatingKey(key) &&
        key === 'utcBedTime' &&
        !!utcBedTime &&
        initialUTCBedTime !== utcBedTime &&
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
        initialUTCWakeTime !== utcWakeTime &&
        utcWakeTime !== initialRecodeValue.current.utcWakeTime
      ) {
        if (!initialRecodeValue.current[key]) {
          grouping.insert.wakeTime = utcWakeTime;
        } else {
          grouping.update.wakeTime = utcWakeTime;
        }
      }
    });

    // dailyLogApi.updateDailyLog(grouping, date!);
  };

  const getLogForEdit = useCallback(
    async (targetDate: string) => {
      const result = await loadLocalDailyLogForEdit({
        startDate: targetDate,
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
        // console.log('---', metric);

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
              userTimezone,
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
              userTimezone,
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
    },
    [changeRatingScore, applyUtcToSleepTime],
  );

  useEffect(() => {
    getLogForEdit(date || dayjs.tz().format(DB_LOG_DATE_FORMAT));
  }, [getLogForEdit, date]);

  return {
    handleSubmit,
  };
}
