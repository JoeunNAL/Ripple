import { useEffect, useState } from 'react';

import { defaultTimeZone } from '@/domains/daily-log/hooks/use-daily-log-creation';
import { getTodayLocalLogs } from '@/domains/daily-log/repository';
import { MetricName } from '@/domains/daily-log/types/key';
import { todayProgressConfig } from '@/screens/daily-log/log-today-screen';
import { getDeviceId } from '@/utils/auth';

type MetricProgressState = Partial<Record<MetricName, boolean>>;

export function useDailyProgress() {
  const [totalCount, setTotalCount] = useState(0);
  const [completedItemCount, setCompletedItemCount] = useState(0);
  const [activeMetricProgress, setActiveMetricProgress] =
    useState<MetricProgressState>({});

  async function getTodayLog(timeZone: string) {
    // dailylog 중 오늘 날짜 기준 디바이스id가 같은 것들만 받아오기
    try {
      const deviceId = await getDeviceId();

      if (!deviceId) {
        throw new Error(`디바이스 정보를 조회할 수 없습니다.`);
      }

      const todayLogs = await getTodayLocalLogs({
        deviceId,
        timeZone,
      });

      if (todayLogs) {
        setTotalCount(todayLogs.total_count);
        setActiveMetricProgress(prev => {
          const result = { ...prev };

          todayLogs.items.forEach(item => {
            result[item.key] = item.is_completed;
          });
          return result;
        });

        // 입력완료 숫자 계산
        setCompletedItemCount(() => {
          const metricKeys = todayProgressConfig.map(config => config.key);

          return todayLogs.items.filter(
            log => log.is_completed && metricKeys.includes(log.key),
          ).length;
        });
      }
    } catch (error) {
      console.log('getTodayLog 오류', error);
    }
  }

  useEffect(() => {
    getTodayLog(defaultTimeZone);
  }, []);

  return {
    totalCount,
    completedItemCount,
    activeMetricProgress,
  };
}
