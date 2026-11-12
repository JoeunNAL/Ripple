import { getDB } from '@/database/initialize-database';
import type {
  AnalysisChartValues,
  AnalysisHeatmapItem,
} from '@/domains/daily-log/constants/chart-sample';
import {
  DB_LOG_DATE_FORMAT,
  DEFAULT_TIME_ZONE,
} from '@/domains/daily-log/constants/form';
import {
  BED_TIME_CLIENT_KEY,
  metricClientKeyMap,
  metricConfigs,
  metricIdMap,
  TOTAL_SLEEP_DURATION_CLIENT_KEY,
  WAKE_TIME_CLIENT_KEY,
} from '@/domains/daily-log/constants/metric';
import type {
  DailyLogAnalysisQueryParams,
  DailyLogFormValues,
  DailyLogRangeQueryParams,
  Nullable,
  UpdateGroup,
} from '@/domains/daily-log/types/form';
import { MetricName } from '@/domains/daily-log/types/key';
import {
  DailyLogTable,
  DailyLogWithMetricRow,
  FieldDataType,
  MetricConfig,
  MetricTable,
} from '@/domains/daily-log/types/table';
import type { MetricCompletionStatus } from '@/domains/daily-log/types/today-process';
import { calculateSleepDurationMinutes } from '@/domains/daily-log/utils';
import {
  isRatingKey,
  isTimeKey,
  isValidMetricName,
  metricAnalysisKeyMap,
} from '@/domains/daily-log/utils/type-guards';
import { NullableSQLiteStatement } from '@/domains/user/types/table';
import { getDeviceId, getUserId } from '@/utils/auth';
import { getNextDay } from '@/utils/date';
import {
  CRASHLYTICS_OPERATIONS,
  CRASHLYTICS_STAGES,
  recordNonFatalError,
} from '@/utils/firebase-crashlytics';
import dayjs from 'dayjs';
import 'dayjs/locale/ko';
import uuid from 'react-native-uuid';

function calculateAverage(values: Nullable<number>[]): Nullable<number> {
  const validValues = values.filter((value): value is number => value !== null);

  if (validValues.length === 0) return null;

  return (
    validValues.reduce((total, value) => total + value, 0) / validValues.length
  );
}

export async function saveDailyLogToLocal(data: DailyLogFormValues) {
  let statement: NullableSQLiteStatement = null;

  try {
    const db = await getDB();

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
    await db.withTransactionAsync(async () => {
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

        // console.log('--실행', metric.label, valueNumeric, valueString);

        // 입력값 있는 것만 INSERT INTO daily_log 실행
        await statement!.executeAsync({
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
    });

    return true; // 성공 시 true 반환
  } catch (error) {
    recordNonFatalError(
      error,
      `${CRASHLYTICS_OPERATIONS.DAILY_LOG}.save`,
      CRASHLYTICS_STAGES.REPOSITORY,
    );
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
  let dailyStatement: NullableSQLiteStatement = null;

  try {
    const db = await getDB();

    dailyStatement = await db.prepareAsync(
      `SELECT * FROM daily_log WHERE date = $date AND device_id = $device_id`,
    );

    // TODO: timezone 적용 필요(라이브러리 변경)
    const todayDate = dayjs().format(DB_LOG_DATE_FORMAT);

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
    recordNonFatalError(
      error,
      `${CRASHLYTICS_OPERATIONS.DAILY_LOG}.load-today`,
      CRASHLYTICS_STAGES.REPOSITORY,
    );
    console.error('getTodayLocalLogs 오류', error);
  } finally {
    await dailyStatement?.finalizeAsync();
  }
}

export async function loadLocalDailyLogsForDateRange({
  startDate,
  endDate,
  timezone = DEFAULT_TIME_ZONE,
}: DailyLogRangeQueryParams) {
  let statement: NullableSQLiteStatement = null;
  
  try {
    const db = await getDB();

    statement = await db.prepareAsync(
      `SELECT * FROM daily_log WHERE date = $date AND device_id = $device_id AND user_id = $user_id`,
    );

    const deviceId = await getDeviceId();
    const userId = await getUserId();

    const totalDays = !endDate
      ? 1
      : Math.max(dayjs(endDate).diff(dayjs(startDate), 'day') + 1, 0);

    const dailyLogList = [];
    let round = 1; // 반복문 조회 회수 카운트
    let targetDate = startDate; // 조회할 날짜

    // dailyLogList 값
    while (round <= totalDays) {
      const LogResult = await statement.executeAsync<DailyLogTable>({
        $date: targetDate,
        $device_id: deviceId,
        $user_id: userId,
      });

      const logsFor1Day = await LogResult.getAllAsync();

      // metrics 값
      const metricsFor1Day = logsFor1Day.map(log => {
        const metricDetails = metricIdMap[log.metric_id];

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
    console.log('loadLocalDailyLogsForDateRange 함수 오류', error);
    recordNonFatalError(
      error,
      `${CRASHLYTICS_OPERATIONS.DAILY_LOG}.load`,
      CRASHLYTICS_STAGES.REPOSITORY,
      {
        startDate,
        endDate: endDate ?? '',
      },
    );

    throw error;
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
  let selectStatement: NullableSQLiteStatement = null;
  let updateStatement: NullableSQLiteStatement = null;
  let insertStatement: NullableSQLiteStatement = null;

  let baseWakeTime: Nullable<string> = null;
  let baseBedTime: Nullable<string> = null;
  let hasBaseTotalSleepTime = false;

  let newWakeTime: Nullable<string> = null;
  let newBedTime: Nullable<string> = null;

  const assignSleepTime = (metric: string, value: string) => {
    if (metric === WAKE_TIME_CLIENT_KEY) {
      newWakeTime = value;
    }

    if (metric === BED_TIME_CLIENT_KEY) {
      newBedTime = value;
    }
  };

  try {
    const db = await getDB();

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

    selectStatement = await db?.prepareAsync(`
      SELECT * from daily_log
        INNER JOIN metric on daily_log.metric_id = metric.id
        where name in ('${MetricName.WAKE_TIME}', '${MetricName.BED_TIME}', '${MetricName.TOTAL_SLEEP_DURATION}') and date = $date and user_id = $user_id and device_id = $device_id;
    `);

    const deviceId = await getDeviceId();
    const userId = await getUserId();
    const nowInSeconds = dayjs().unix();
    const isSynced = false;

    await db.withTransactionAsync(async () => {
      // 추가
      const insertMetrics = Object.keys(
        group.insert,
      ) as (keyof typeof group.insert)[];

      for (const metric of insertMetrics) {
        if (metricClientKeyMap.has(metric)) {
          // 기상시간, 취침시간, 총 수면시간 계산용
          if (
            metric === WAKE_TIME_CLIENT_KEY ||
            metric === BED_TIME_CLIENT_KEY
          ) {
            assignSleepTime(metric, group.insert[metric] as string);
          }

          // 그 외 항목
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

          // console.log('추가 항목: ', metric, value, typeof value);

          await insertStatement!.executeAsync({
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
          // 기상시간, 취침시간, 총 수면시간 계산용
          if (
            metric === WAKE_TIME_CLIENT_KEY ||
            metric === BED_TIME_CLIENT_KEY
          ) {
            assignSleepTime(metric, group.update[metric] as string);
          }

          // 그 외 항목
          const metricConfig: MetricConfig = metricClientKeyMap.get(metric)!;

          const value = group.update[metric];
          const stringValue =
            metricConfig.value_type === 'string' && typeof value === 'string'
              ? (value ?? null)
              : null;
          const numericValue =
            metricConfig.value_type === 'numeric' && typeof value === 'number'
              ? (value ?? null)
              : null;

          // console.log('업데이트 항목: ', metric, value, typeof value);

          await updateStatement!.executeAsync({
            $updated_at: nowInSeconds,
            $timezone: timezone,
            $value_string: stringValue,
            $value_numeric: numericValue,
            $device_id: deviceId,
            $is_synced: isSynced ? 1 : 0,
            $date: date,
            $metric_id: metricConfig.id,
            $user_id: userId,
          });
        }
      }

      // 변경된 기상시간, 취침시간이 없으면 총 수면시간 계산할 필요 없음
      if (!newWakeTime && !newBedTime) return;

      // console.log('변경된 취침, 기상시간 있음');

      // 총 수면시간 추가/수정
      const selectResult = await selectStatement!.executeAsync<DailyLogTable>({
        $date: date,
        $device_id: deviceId,
        $user_id: userId,
      });

      const existingLogs = await selectResult.getAllAsync();

      existingLogs.forEach(log => {
        const logMetric = metricIdMap[log.metric_id].client_key;

        if (logMetric === BED_TIME_CLIENT_KEY) {
          baseBedTime = log.value_string;
        }

        if (logMetric === WAKE_TIME_CLIENT_KEY) {
          baseWakeTime = log.value_string;
        }

        if (
          logMetric === TOTAL_SLEEP_DURATION_CLIENT_KEY &&
          log.value_numeric > 0
        ) {
          hasBaseTotalSleepTime = true;
        }
      });

      const resolvedWakeTime = newWakeTime ?? baseWakeTime;
      const resolvedBedTime = newBedTime ?? baseBedTime;

      if (resolvedWakeTime && resolvedBedTime) {
        const total = calculateSleepDurationMinutes(
          resolvedBedTime,
          resolvedWakeTime,
        );

        if (hasBaseTotalSleepTime) {
          // console.log('수면시간 업데이트 항목: ', total);

          await updateStatement!.executeAsync({
            $updated_at: nowInSeconds,
            $timezone: timezone,
            $value_string: null,
            $value_numeric: total,
            $device_id: deviceId,
            $is_synced: isSynced ? 1 : 0,
            $date: date,
            $metric_id: metricIdMap[5].id,
            $user_id: userId,
          });
        } else {
          // console.log('수면시간 추가 항목: ', total);

          await insertStatement!.executeAsync({
            $id: uuid.v4(),
            $created_at: nowInSeconds,
            $updated_at: nowInSeconds,
            $metric_id: metricIdMap[5].id,
            $date: date,
            $timezone: timezone,
            $value_string: null,
            $value_numeric: total,
            $user_id: userId,
            $device_id: deviceId,
            $is_synced: isSynced ? 1 : 0,
          });
        }
      }
    });

    return true;
  } catch (error) {
    recordNonFatalError(
      error,
      `${CRASHLYTICS_OPERATIONS.DAILY_LOG}.update`,
      CRASHLYTICS_STAGES.REPOSITORY,
    );
    console.log('updateDailyLogToLocal 에러', error);

    return false;
  } finally {
    await updateStatement?.finalizeAsync();
    await insertStatement?.finalizeAsync();
    await selectStatement?.finalizeAsync();
  }
}

export async function loadLocalAnalysisData({
  startDate,
  endDate,
  timezone = DEFAULT_TIME_ZONE,
}: DailyLogAnalysisQueryParams) {
  let selectStatement: NullableSQLiteStatement = null;
  let metricStatement: NullableSQLiteStatement = null;
  let monthlyStatement: NullableSQLiteStatement = null;
  
  try {
    const db = await getDB();

    selectStatement = await db.prepareAsync(`
      SELECT dl.*, m.id AS metric_id, m.name AS metric_name
        FROM daily_log dl
        INNER JOIN metric m ON dl.metric_id = m.id
        WHERE dl.user_id = $user_id 
          AND dl.device_id = $device_id
          AND m.is_active = 1
          AND dl.date BETWEEN $start_date AND $end_date
        ORDER BY dl.date ASC;
    `);
    metricStatement = await db.prepareAsync(
      `SELECT * FROM metric where is_active = 1`,
    );

    const deviceId = await getDeviceId();
    const userId = await getUserId();

    // join 되어있는 로그 정보
    const logResult = await selectStatement.executeAsync<DailyLogWithMetricRow>(
      {
        $user_id: userId,
        $device_id: deviceId,
        $start_date: startDate,
        $end_date: endDate,
      },
    );
    const selectedLogs = await logResult.getAllAsync();

    const metricResult = await metricStatement.executeAsync<MetricTable>();
    const activeMetrics = await metricResult.getAllAsync();
    const totalActiveMetricCount = activeMetrics.length;

    // console.log('--: ', selectedLogs);

    const totalDays = dayjs(endDate).diff(dayjs(startDate), 'day') + 1;
    const emptyValues = () => Array<Nullable<number>>(totalDays).fill(null);

    const analysisValues: AnalysisChartValues = {
      sleep: emptyValues(),
      mood: emptyValues(),
      sleep_quality: emptyValues(),
      control: emptyValues(),
      goal_satisfaction: emptyValues(),
    };

    // 반환값 values 형태로 변환
    for (const log of selectedLogs) {
      const metricName = log.metric_name;
      // console.log('메트릭 항목: ', metricName, log);

      if (!isValidMetricName(metricName)) continue;

      // console.log('메트릭 항목 남음: ', metricName);

      const analysisKey = metricAnalysisKeyMap[metricName];
      const targetValues = analysisValues[analysisKey];
      if (!targetValues) continue;

      const dayIndex = dayjs(log.date).diff(dayjs(startDate), 'day');
      if (dayIndex < 0 || dayIndex >= totalDays) continue;

      targetValues[dayIndex] = log.value_numeric;
    }

    // heatmap 배열 계산
    const activeMetricIds = new Set(activeMetrics.map(metric => metric.id));
    const recordedMetricIdsByDate = new Map<string, Set<number>>();

    for (const log of selectedLogs) {
      if (!activeMetricIds.has(log.metric_id)) continue;

      const recordedMetricIds =
        recordedMetricIdsByDate.get(log.date) ?? new Set<number>();
      recordedMetricIds.add(log.metric_id);
      recordedMetricIdsByDate.set(log.date, recordedMetricIds);
    }

    const heatmap: AnalysisHeatmapItem[] = [];

    for (let dayIndex = 0; dayIndex < totalDays; dayIndex++) {
      const date = dayjs(startDate)
        .add(dayIndex, 'day')
        .format(DB_LOG_DATE_FORMAT);
      const recordedMetricCount = recordedMetricIdsByDate.get(date)?.size ?? 0;
      // console.log('-- : ', recordedMetricIdsByDate.get(date));

      heatmap.push({
        date,
        day_of_week: dayjs(date).locale('ko').format('dd'),
        recorded_count: recordedMetricCount,
      });
    }

    // values에 채운 기록을 기반으로 평균 계산
    const sleepAverage = calculateAverage(analysisValues.sleep);
    const metricAverages = {
      mood: calculateAverage(analysisValues.mood),
      sleep_quality: calculateAverage(analysisValues.sleep_quality),
      control: calculateAverage(analysisValues.control),
      goal_satisfaction: calculateAverage(analysisValues.goal_satisfaction),
    };

    // 기간 동안의 기록 현황 퍼센트 계산
    const totalMetricCount = totalActiveMetricCount * totalDays;
    const recordCompletionPercent = totalMetricCount
      ? Math.round((selectedLogs.length / totalMetricCount) * 100)
      : 0;

    // 조회한 달 monthly_record 추출 (해당 달 전체 기록 일자)
    const firstMonthPattern = `${dayjs(startDate).format('YYYY-MM')}%`;
    const lastMonthPattern = `${dayjs(endDate).format('YYYY-MM')}%`;
    const isSameMonth = firstMonthPattern === lastMonthPattern;
    const monthCondition = isSameMonth
      ? 'dl.date LIKE $first_month'
      : '(dl.date LIKE $first_month OR dl.date LIKE $last_month)';

    monthlyStatement = await db.prepareAsync(`
      SELECT DISTINCT dl.date
        FROM daily_log dl
        INNER JOIN metric m ON dl.metric_id = m.id
        WHERE dl.user_id = $user_id
          AND dl.device_id = $device_id
          AND m.is_active = 1
          AND ${monthCondition}
        ORDER BY dl.date ASC;
    `);

    const monthlyResult = await monthlyStatement.executeAsync<{ date: string }>(
      {
        $user_id: userId,
        $device_id: deviceId,
        $first_month: firstMonthPattern,
        ...(!isSameMonth && { $last_month: lastMonthPattern }),
      },
    );
    const monthlyLogs = await monthlyResult.getAllAsync();

    const monthlyRecord = [];
    let targetMonth = dayjs(startDate).startOf('month');
    const lastMonth = dayjs(endDate).startOf('month');

    while (targetMonth.isBefore(lastMonth) || targetMonth.isSame(lastMonth)) {
      const yearMonth = targetMonth.format('YYYY-MM');

      monthlyRecord.push({
        year_month: yearMonth,
        total_days: targetMonth.daysInMonth(),
        recorded_days: monthlyLogs.filter(
          log => dayjs(log.date).format('YYYY-MM') === yearMonth,
        ).length,
      });

      targetMonth = targetMonth.add(1, 'month');
    }

    return {
      start_date: startDate,
      end_date: endDate,
      total_active_metrics: totalActiveMetricCount,
      summary: {
        sleep_avg: sleepAverage,
        metrics_avg: metricAverages,
        record_completion_percent: recordCompletionPercent,
        monthly_record: monthlyRecord,
      },
      chart: {
        ...analysisValues,
      },
      heatmap,
    };
  } catch (error) {
    console.log('loadLocalAnalysisData 함수 오류', error);
    recordNonFatalError(
      error,
      `${CRASHLYTICS_OPERATIONS.DAILY_LOG}.load-analysis`,
      CRASHLYTICS_STAGES.REPOSITORY,
      {
        startDate,
        endDate: endDate ?? '',
      },
    );

    throw error;
  } finally {
    await selectStatement?.finalizeAsync();
    await metricStatement?.finalizeAsync();
    await monthlyStatement?.finalizeAsync();
  }
}
