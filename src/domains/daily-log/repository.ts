import { getDB } from '@/database/initialize-database';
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
import {
  DailyLogTable,
  DailyLogWithMetricRow,
  FieldDataType,
  MetricConfig,
  MetricTable,
} from '@/domains/daily-log/types/table';
import { NullableSQLiteStatement } from '@/domains/user/types/table';
import { getDeviceId, getUserId } from '@/utils/auth';
import { getNextDay } from '@/utils/date';
import dayjs from 'dayjs';
import 'dayjs/locale/ko';
import uuid from 'react-native-uuid';
import type {
  AnalysisChartValues,
  AnalysisHeatmapItem,
} from './constants/chart-sample';
import type {
  DailyLogAnalysisQueryParams,
  DailyLogFormValues,
  DailyLogRangeQueryParams,
  Nullable,
  UpdateGroup,
} from './types/form';
import { MetricName } from './types/key';
import type { MetricCompletionStatus } from './types/today-process';
import { calculateSleepDurationMinutes } from './utils';
import {
  isRatingKey,
  isTimeKey,
  isValidMetricName,
  metricAnalysisKeyMap,
} from './utils/type-guards';

function calculateAverage(values: Nullable<number>[]) {
  const validValues = values.filter((value): value is number => value !== null);

  if (validValues.length === 0) return 0;

  return (
    validValues.reduce((total, value) => total + value, 0) / validValues.length
  );
}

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

  let baseWakeTime: Nullable<string> = null;
  let baseBedTime: Nullable<string> = null;
  let hasBaseTotalSleepTime = false;

  let newWakeTime: Nullable<string> = null;
  let newBedTime: Nullable<string> = null;

  const assignSleepWakeTime = (metric: string, value: string) => {
    if (metric === WAKE_TIME_CLIENT_KEY) {
      newWakeTime = value;
    }

    if (metric === BED_TIME_CLIENT_KEY) {
      newBedTime = value;
    }
  };

  console.log('-- group.update', group.update);
  console.log('-- group.insert', group.insert);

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

    selectStatement = await db?.prepareAsync(`
      SELECT * from daily_log
        INNER JOIN metric on daily_log.metric_id = metric.id
        where name in ('${MetricName.WAKE_TIME}', '${MetricName.BED_TIME}', '${MetricName.TOTAL_SLEEP_DURATION}') and date = $date and user_id = $user_id and device_id = $device_id;
    `);

    const deviceId = await getDeviceId();
    const userId = await getUserId();
    const nowInSeconds = dayjs().unix();
    const isSynced = false;

    // 추가
    const insertMetrics = Object.keys(
      group.insert,
    ) as (keyof typeof group.insert)[];

    for (const metric of insertMetrics) {
      if (metricClientKeyMap.has(metric)) {
        // 기상시간, 취침시간, 총 수면시간 계산용
        if (metric === WAKE_TIME_CLIENT_KEY || metric === BED_TIME_CLIENT_KEY) {
          assignSleepWakeTime(metric, group.insert[metric] as string);
        }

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

        await insertStatement.executeAsync({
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
        if (metric === WAKE_TIME_CLIENT_KEY || metric === BED_TIME_CLIENT_KEY) {
          assignSleepWakeTime(metric, group.update[metric] as string);
        }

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

        await updateStatement.executeAsync({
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
    if (!newWakeTime && !newBedTime) return true;

    // 총 수면시간 추가/수정
    const selectResult = await selectStatement.executeAsync<DailyLogTable>({
      $date: date,
      $device_id: deviceId,
      $user_id: userId,
    });

    const existingLogs = await selectResult.getAllAsync();

    existingLogs.forEach(log => {
      console.log('불러온 log : ', log.metric_id, log);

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
        await updateStatement.executeAsync({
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
        await insertStatement.executeAsync({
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
  } catch (error) {
    console.log('updateDailyLogToLocal 에러', error);
  } finally {
    await updateStatement?.finalizeAsync();
    await insertStatement?.finalizeAsync();
    await selectStatement?.finalizeAsync();
  }

  return true;
}

export async function loadLocalAnalysisData({
  startDate,
  endDate,
  timezone = DEFAULT_TIME_ZONE,
}: DailyLogAnalysisQueryParams) {
  const db = await getDB();

  let selectStatement: NullableSQLiteStatement = null;
  let metricStatement: NullableSQLiteStatement = null;
  let monthlyStatement: NullableSQLiteStatement = null;

  try {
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

    /**
     * 1. metric과 daily_log를 join
     *    (date 기준으로 정렬)
     *    (is_active = ture)(date가 범위 안에 해당한 걸)(user_id, device_id 동일)
     * 2. 조인테이블을 순회하며 values의 형태로 만듬
     *    key : metric name으로 매칭
     *    인덱스 : daily_log.date와 시작점의 diff가 저장 위치
     *    없으면 null 추가
     *
     * 3. 평균 수면시간, 항목별 평균값 계산 : values 활용
     *    values.sleep SUM() * 60 / 미입력값 제외한 개수

     * 4. recode 퍼센트 계산
     *    matric 테이블에서 active한 것의 개수 추출
     *    비율 : 조인테이블 항목수 / 활성매트릭 개수 * (시작날-끝날 차이 일자)
     * 
     * 5. heatmap 계산
     * 6. monthly_record
     *    최대 2회 반복(시작날 끝날이 다르면 2개, 같으면 1개 추가)
     *    total_days -> dayjs메서드
     * 7. recorded_days
     *    year_month 전체의 기록 일자 개수
     *
     */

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

    console.log('--: ', selectedLogs);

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
      console.log('메트릭 항목: ', metricName, log);

      if (!isValidMetricName(metricName)) continue;

      console.log('메트릭 항목 남음: ', metricName);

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
  } finally {
    await selectStatement?.finalizeAsync();
    await metricStatement?.finalizeAsync();
    await monthlyStatement?.finalizeAsync();
  }
}
