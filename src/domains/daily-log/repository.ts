import { getDB } from '@/database/initialize-database';
import {
  DB_LOG_DATE_FORMAT,
  DEFAULT_TIME_ZONE,
  TOTAL_SLEEP_DURATION_CLIENT_KEY,
} from '@/domains/daily-log/constants/form';
import {
  metricConfigs,
  metricIdMap,
} from '@/domains/daily-log/constants/metric';
import {
  DailyLogTable,
  FieldDataType,
  MetricConfig,
} from '@/domains/daily-log/types/table';
import { NullableSQLiteStatement } from '@/domains/user/types/table';
import { getDeviceId, getUserId } from '@/utils/auth';
import { getNextDay } from '@/utils/date';
import dayjs from 'dayjs';
import uuid from 'react-native-uuid';
import type {
  DailyLogFormValues,
  DailyLogRangeQueryParams,
  Nullable,
  UpdateGroup,
} from './types/form';
import { MetricClientKey } from './types/key';
import type { MetricCompletionStatus } from './types/today-process';
import { isRatingKey, isTimeKey } from './utils/type-guards';

export async function saveDailyLogToLocal(data: DailyLogFormValues) {
  const db = await getDB();

  let statement: NullableSQLiteStatement = null;

  try {
    statement = await db.prepareAsync(
      `INSERT INTO daily_log (
        id, created_at, updated_at, metric_id, date, timezone, value_string, value_numeric, user_id, device_id, is_synced
      ) VALUES (
        $id, $created_at, $updated_at, $metric_id, $date, $timezone, $value_string, $value_numeric, $user_id, $device_id, $is_synced
      );`,
    );

    const deviceId = await getDeviceId();
    const userId = await getUserId();
    const nowInSeconds = dayjs().unix();
    const isSynced = false;

    // 로컬DB 측정값별 타입 변환
    // 생성 시각(created_at)과 수정 시각(updated_at)은 초 단위 Unix Timestamp로 기록
    // 기상시간, 취침시간은 UTC ISO 8601 형식(z 포함)으로 기록
    // 총 수면시간은 분 단위로 환산하여 기록
    for (const metric of metricConfigs) {
      const key = metric.client_key;

      if (key !== TOTAL_SLEEP_DURATION_CLIENT_KEY && !data[key]) continue;

      const logId = uuid.v4();
      const metricId = metric.id;

      let valueString: Nullable<string> = null;
      let valueNumeric: Nullable<number> = null;

      if (key === TOTAL_SLEEP_DURATION_CLIENT_KEY) {
        if (!data.wakeTime || !data.bedTime) continue;

        const totalSleepDuration = dayjs(data.wakeTime).diff(
          dayjs(data.bedTime),
          'minute',
        );

        valueNumeric = totalSleepDuration;
      } else if (metric.value_type === 'string') {
        if (isTimeKey(key)) {
          valueString = data[key];
        }

        if (valueString === null) continue;
      } else if (metric.value_type === 'numeric') {
        if (isRatingKey(key)) {
          valueNumeric = data[key];
        }

        if (valueNumeric === null) continue;
      }

      console.log('--실행', metric.label, valueNumeric, valueString);
      // 입력값 있는 것만 INSERT INTO daily_log 실행
      await statement.executeAsync({
        $id: logId,
        $created_at: nowInSeconds,
        $updated_at: nowInSeconds,
        $metric_id: metricId,
        $date: data.date,
        $timezone: data.timeZone,
        $value_string: valueString,
        $value_numeric: valueNumeric,
        $user_id: userId,
        $device_id: deviceId,
        $is_synced: isSynced ? 1 : 0, // 규칙 1 반영 (0 또는 1)
      });
    }

    return true; // 성공 시 true 반환
  } catch (error) {
    console.log('saveDailyLogToLocal 에러', error);

    return false; // 실패 시 false 반환
  } finally {
    await statement?.finalizeAsync();
  }
}

export async function getTodayLocalLogs({
  deviceId,
  timezone,
}: {
  deviceId: string;
  timezone: string;
}) {
  const db = await getDB();

  let dailyStatement: NullableSQLiteStatement = null;

  try {
    dailyStatement = await db.prepareAsync(
      `SELECT * FROM daily_log WHERE date = $date AND device_id = $device_id`,
    );

    const todayDate = dayjs().tz(timezone).format(DB_LOG_DATE_FORMAT);

    const logResult = await dailyStatement.executeAsync<DailyLogTable>({
      $date: todayDate,
      $device_id: deviceId,
    });

    const logRecords = await logResult.getAllAsync();
    const formattedLogs: MetricCompletionStatus[] = logRecords.map(
      (rowValue: DailyLogTable) => {
        const metricConfig = metricIdMap[rowValue.metric_id];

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
    await dailyStatement?.finalizeAsync();
  }
}

export async function loadLocalDailyLogForEdit({
  startDate,
  endDate,
  timezone = DEFAULT_TIME_ZONE,
}: DailyLogRangeQueryParams) {
  const db = await getDB();

  let statement: NullableSQLiteStatement = null;
  console.log('진입1');

  try {
    statement = await db.prepareAsync(
      `SELECT * FROM daily_log WHERE date = $date AND device_id = $device_id AND user_id = $user_id`,
    );

    const deviceId = await getDeviceId();
    const userId = await getUserId();

    const totalDays = !endDate
      ? 1
      : dayjs(endDate).diff(dayjs(startDate), 'day');

    const dailyLogList = [];
    let round = 1; // 반복문 조회 회수 카운트
    let targetDate = startDate; // 조회할 날짜

    // dailyLogList 값
    while (round <= totalDays) {
      console.log('반복', targetDate);
      const LogResult = await statement.executeAsync<DailyLogTable>({
        $date: targetDate,
        $device_id: deviceId,
        $user_id: userId,
      });
      const logsFor1Day = await LogResult.getAllAsync();
      console.log('반복2', logsFor1Day);

      // metrics 값
      const metricsFor1Day = logsFor1Day.map(log => {
        const metricDetails = metricIdMap[log.metric_id];
        console.log('진입3', metricDetails);

        const metricValue =
          metricDetails.value_type === FieldDataType.NUMERIC
            ? { value_number: log.value_numeric, value_string: null }
            : { value_string: log.value_string, value_number: null };

        return {
          log_id: log.id,
          created_at: log.created_at,
          updated_at: log.updated_at,
          metric_id: log.metric_id,
          ...metricValue,
          device_id: log.device_id,
          is_synced: log.is_synced,
          metric_name: metricDetails.label,
          value_format: metricDetails.input_component,
          description: metricDetails.description,
          unit: metricDetails.unit,
          version: metricDetails.version,
        };
      });

      dailyLogList.push({
        date: targetDate,
        timezone,
        user_id: userId,
        metrics: metricsFor1Day,
      });

      // 다음날 설정
      targetDate = getNextDay(targetDate, DB_LOG_DATE_FORMAT);

      // 반복문 횟수 제어용
      round++;
    }

    return {
      start_date: startDate,
      end_date: endDate || null,
      total_days: totalDays,
      daily_logs: dailyLogList,
    };
  } catch (error) {
    console.log('loadLocalDailyLogForEdit 함수 오류', error);
  } finally {
    await statement?.finalizeAsync();
  }
}

export async function updateDailyLogToLocal({
  group,
  date,
  timezone = DEFAULT_TIME_ZONE,
}: {
  group: UpdateGroup;
  date: string;
  timezone: string;
}) {
  const db = await getDB();

  let selectStatement: NullableSQLiteStatement = null;
  let updateStatement: NullableSQLiteStatement = null;
  let insertStatement: NullableSQLiteStatement = null;

  let baseWakeTime;
  let baseBedTime;
  let baseTotalSleepTime;

  try {
    updateStatement = await db.prepareAsync(`
      UPDATE daily_log
      SET
        updated_at = $updated_at,
        timezone = $timezone,
        value_string = $value_string,
        value_numeric = $value_numeric,
        device_id = $device_id,
        is_synced = $is_synced
      WHERE 
        date = $date AND 
        metric_id = $metric_id AND 
        user_id = $user_id;
    `);

    insertStatement = await db.prepareAsync(
      `INSERT INTO daily_log (
        id, created_at, updated_at, metric_id, date, timezone, value_string, value_numeric, user_id, device_id, is_synced
      ) VALUES (
        $id, $created_at, $updated_at, $metric_id, $date, $timezone, $value_string, $value_numeric, $user_id, $device_id, $is_synced
      );`,
    );

    selectStatement = await db.prepareAsync(`
      SELECT * FROM daily_log
      WHERE date = $date 
        AND name IN ($bed_time, $sleep_duration, $wake_time);
    `);

    const deviceId = await getDeviceId();
    const userId = await getUserId();
    const nowInSeconds = dayjs().unix();
    const isSynced = false;

    // 맵핑용
    const metricClientKeyMap = new Map<MetricClientKey, MetricConfig>();
    metricConfigs.forEach(config => {
      metricClientKeyMap.set(config.client_key, config);
    });

    // 추가
    const insertMetrics = Object.keys(
      group.insert,
    ) as (keyof typeof group.insert)[];

    for (const metric of insertMetrics) {
      if (metricClientKeyMap.has(metric)) {
        const logId = uuid.v4();
        const metricConfig: MetricConfig = metricClientKeyMap.get(metric)!;

        const value = group.insert[metric];
        const stringValue =
          metricConfig.value_type === 'string' && typeof value === 'string'
            ? (value ?? null)
            : null;
        const numericValue =
          metricConfig.value_type === 'numeric' && typeof value === 'number'
            ? (value ?? null)
            : null;

        await insertStatement?.executeAsync({
          $id: logId,
          $created_at: nowInSeconds,
          $updated_at: nowInSeconds,
          $metric_id: metricConfig.id,
          $date: date,
          $timezone: timezone,
          $value_string: stringValue,
          $value_numeric: numericValue,
          $user_id: userId,
          $device_id: deviceId,
          $is_synced: isSynced ? 1 : 0,
        });
      }
    }

    // 수정
    const updateMetrics = Object.keys(
      group.update,
    ) as (keyof typeof group.update)[];

    for (const metric of updateMetrics) {
      if (metricClientKeyMap.has(metric)) {
        const metricConfig: MetricConfig = metricClientKeyMap.get(metric)!;

        const value = group.insert[metric];
        const stringValue =
          metricConfig.value_type === 'string' && typeof value === 'string'
            ? (value ?? null)
            : null;
        const numericValue =
          metricConfig.value_type === 'numeric' && typeof value === 'number'
            ? (value ?? null)
            : null;

        await updateStatement.executeAsync({
          $updated_at: nowInSeconds,
          $timezone: timezone,
          $value_string: stringValue,
          $value_numeric: numericValue,
          $device_id: deviceId,
          $is_synced: isSynced,
          // 매칭 조건
          $date: date,
          $metric_id: metricConfig?.id,
          $user_id: userId,
        });
      }
    }

    // 총 수면시간 추가/수정
  } catch (error) {
    console.log('updateDailyLogToLocal 에러', error);
  } finally {
    await updateStatement?.finalizeAsync();
    await insertStatement?.finalizeAsync();
    await selectStatement?.finalizeAsync();
  }

  /**
   * // 이 값으로 총 수면시간 계산
   *
   * 원래기상시간 a let
   * 원래취침시간 b let
   * 원래 총수면시간 s let
   *
   * insert {}
   * update {}
   *
   * 1. insert의 각 명령문 추가 실행 saveDailyLogToLocal
   *      1-1. 있다면 a혹은 b 덮어쓰기
   * 2. update로 각 명령문 업데이트 실행
   *      2-1. 있다면 a혹은 b 덮어쓰기
   *
   * 3. <<총 수면시간 계산 로직 수행>>
   *
   * 3-1 a,b 둘다 없음 수면계산할 필요 없어서 return
   * 3-2 총 수면시간, 원래 취침시간, 원래 기상시간 불러오기 s, a/b 없는 값만 할당
   *
   * 3-4 a,b 하나라도 없으면 return
   * 3-5 s가 있다면 update 명령문/없다면 insert
   *     - value:  a,b로 수면시간 계산
   */

  console.log('-- group.update', group.update);
  console.log('-- group.insert', group.insert);

  
  return true;
}
