import { DEFAULT_TIME_ZONE } from '@/domains/daily-log/constants/form';
import { todayProgressConfig } from '@/domains/daily-log/constants/today-progress';
import { getTodayLocalLogs } from '@/domains/daily-log/repository';
import type { MetricProgressState } from '@/domains/daily-log/types/today-process';
import { getDeviceId } from '@/utils/auth';
import {
  CRASHLYTICS_OPERATIONS,
  CRASHLYTICS_STAGES,
  recordNonFatalError,
} from '@/utils/firebase-crashlytics';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

export function useDailyProgress() {
  const [totalCount, setTotalCount] = useState(0);
  const [completedItemCount, setCompletedItemCount] = useState(0);
  const [hasTodayData, setHasTodayData] = useState(false);
  const [activeMetricProgress, setActiveMetricProgress] =
    useState<MetricProgressState>({});

  const getTodayLog = useCallback(async (timezone: string) => {
    // dailylog 중 오늘 날짜 기준 디바이스id가 같은 것들만 받아오기
    try {
      const deviceId = await getDeviceId();

      if (!deviceId) {
        throw new Error(`디바이스 정보를 조회할 수 없습니다.`);
      }

      const todayLogs = await getTodayLocalLogs({
        deviceId,
        timezone,
      });

      if (todayLogs) {
        setTotalCount(todayLogs.total_count);
        setHasTodayData(todayLogs.items.length > 0);
        setActiveMetricProgress(
          Object.fromEntries(
            todayLogs.items.map(item => [item.key, item.is_completed]),
          ),
        );

        // 입력완료 숫자 계산
        setCompletedItemCount(() => {
          const metricKeys = todayProgressConfig.map(config => config.key);

          return todayLogs.items.filter(
            log => log.is_completed && metricKeys.includes(log.key),
          ).length;
        });
      }
    } catch (error) {
      recordNonFatalError(
        error,
        `${CRASHLYTICS_OPERATIONS.DAILY_LOG}.load-today`,
        CRASHLYTICS_STAGES.HOOK,
      );
      console.log('getTodayLog 오류', error);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      getTodayLog(DEFAULT_TIME_ZONE);
    }, [getTodayLog]),
  );

  return {
    totalCount,
    completedItemCount,
    activeMetricProgress,
    hasTodayData,
  };
}
