import { getDB } from '@/database/initialize-database';
import {
  DB_LOG_DATE_FORMAT,
  TOTAL_SLEEP_DURATION_CLIENT_KEY,
} from '@/domains/daily-log/constants/form';
import uuid from 'react-native-uuid';
import { metricConfigs } from './constants/metric';
import { DailyLogFormValues } from './types/form';

import keys from '@/constants/key';
import { DailyLogTable } from '@/domains/daily-log/types/table';
import { NullableSQLiteStatement } from '@/domains/user/types/table';
import secureStorage from '@/utils/secure-storage';
import dayjs from 'dayjs';
import { MetricCompletionStatus } from './types/today-process';

export async function saveDailyLogToLocal(data: DailyLogFormValues) {
  const db = await getDB();
  const statement = await db.prepareAsync(
    `INSERT INTO daily_log (
        id, created_at, updated_at, metric_id, date, timezone, value_string, value_numeric, user_id, device_id, is_synced
      ) VALUES (
        $id, $createdAt, $updatedAt, $metricId, $date, $timezone, $valueString, $valueNumeric, $userId, $deviceId, $isSynced
      );`,
  );

  try {
    // 로컬DB 측정값별 타입 변환
    // 생성 시각(created_at)과 수정 시각(updated_at)은 초 단위 Unix Timestamp로 기록
    // 기상시간, 취침시간은 UTC ISO 8601 형식(z 포함)으로 기록
    // 총 수면시간은 분 단위로 환산하여 기록

    const userInfo = await secureStorage.getItem(keys.USER_INFO_KEY);
    const deviceId = await secureStorage.getItem(keys.DEVICE_ID_KEY);
    const userId = JSON.parse(userInfo).id;
    const nowInSeconds = dayjs().unix();
    const isSynced = false;

    for (const metric of metricConfigs) {
      const logId = uuid.v4();
      const metricId = metric.id;

      let valueString: string | null = null;
      let valueNumeric: number | null = null;

      if (metric.client_key === TOTAL_SLEEP_DURATION_CLIENT_KEY) {
        const totalSleepDuration =
          (dayjs(data.wakeTime).unix() - dayjs(data.bedTime).unix()) / 60; // 분 단위
        valueNumeric = totalSleepDuration;
      } else if (metric.value_type === 'string') {
        valueString = data[
          metric.client_key as keyof DailyLogFormValues
        ] as string;
      } else if (metric.value_type === 'numeric') {
        valueNumeric = data[
          metric.client_key as keyof DailyLogFormValues
        ] as number;
      }

      // INSERT INTO daily_log 실행
      await statement.executeAsync({
        $id: logId,
        $createdAt: nowInSeconds,
        $updatedAt: nowInSeconds,
        $metricId: metricId,
        $date: data.date,
        $timezone: data.timeZone,
        $valueString: valueString,
        $valueNumeric: valueNumeric,
        $userId: userId,
        $deviceId: deviceId,
        $isSynced: isSynced ? 1 : 0, // 규칙 1 반영 (0 또는 1)
      });
    }

    return true; // 성공 시 true 반환
  } catch (error) {
    console.log('saveDailyLogToLocal 에러', error);

    return false; // 실패 시 false 반환
  } finally {
    await statement.finalizeAsync();
  }
}

export async function getTodayLocalLogs({
  deviceId,
  timeZone,
}: {
  deviceId: string;
  timeZone: string;
}) {
  const db = await getDB();

  let dailyStatement: NullableSQLiteStatement = null;

  try {
    dailyStatement = await db.prepareAsync(
      `SELECT * FROM daily_log WHERE date = $date AND device_id = $device_id`,
    );

    const todayDate = dayjs().tz(timeZone).format(DB_LOG_DATE_FORMAT);

    const logResult = await dailyStatement.executeAsync<DailyLogTable>({
      $date: todayDate,
      $device_id: deviceId,
    });

    const logRecords = await logResult.getAllAsync();
    const formattedLogs: MetricCompletionStatus[] = logRecords.map(
      (rowValue: DailyLogTable) => {
        const metricConfig = metricConfigs[rowValue.metric_id - 1];

        return {
          key: metricConfig.type,
          is_completed:
            metricConfig.value_type === 'string'
              ? !!rowValue.value_string
              : !!rowValue.value_numeric,
        };
      },
    );

    return {
      date: todayDate,
      total_count: 5,
      items: formattedLogs,
    };
  } catch (error) {
    console.error('getTodayLocalLogs 오류', error);
  } finally {
    dailyStatement?.finalizeAsync();
  }
}
