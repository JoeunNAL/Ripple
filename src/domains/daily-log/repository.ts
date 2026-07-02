import { databaseName } from '@/database/initialize-database';
import { DailyLog } from '@/domains/daily-log/api';
import * as SQLite from 'expo-sqlite';

export async function saveDailyLogToLocal(data: DailyLog) {
  let statement: undefined | SQLite.SQLiteStatement;
  const db = await SQLite.openDatabaseAsync(databaseName);

  try {
    statement = await db.prepareAsync(
      `INSERT INTO daily_log (
        id, 
        created_at, 
        updated_at, 
        metric_id, 
        date, 
        timezone, 
        value_string, 
        value_numeric, 
        user_id, 
        device_id, 
        is_synced
      ) VALUES (
        $id, 
        $createdAt, 
        $updatedAt, 
        $metricId, 
        $date, 
        $timezone, 
        $valueString, 
        $valueNumeric, 
        $userId, 
        $deviceId, 
        $isSynced
      );`,
    );

    // TODO: 클라이언트 전달값과 DB 저장값 간의 매핑을 위한 변환 작업

    await statement.executeAsync({
      // $id: logId,
      // $createdAt: nowInSeconds,
      // $updatedAt: nowInSeconds,
      // $metricId: getMetricId(),
      // $date: data.date,
      // $timezone: data.timeZone,
      // // $valueString: valueString,
      // // $valueNumeric: valueNumeric, // 시간/시각 환산 규칙은 호출부에서 처리 후 진입
      // $userId: userId,
      // // $deviceId: deviceId,
      // $isSynced: isSynced ? 1 : 0, // 규칙 1 반영 (0 또는 1)
    });
  } catch (error) {
    // TODO: 에러 핸들링
    console.log('saveDailyLogToLocal 에러', error);
  } finally {
    await statement?.finalizeAsync();
  }
}
