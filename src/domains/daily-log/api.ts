import { DEFAULT_TIME_ZONE } from '@/domains/daily-log/constants/form';
import {
  loadLocalAnalysisData,
  loadLocalDailyLogsForDateRange,
  saveDailyLogToLocal,
  updateDailyLogToLocal,
} from '@/domains/daily-log/repository';
import {
  DailyLogFormValues,
  UpdateGroup,
} from '@/domains/daily-log/types/form';
import {
  logDailyRecordEdit,
  logDailyRecordSave,
} from '@/utils/firebase-analytics';
import {
  CRASHLYTICS_OPERATIONS,
  CRASHLYTICS_STAGES,
  recordNonFatalError,
} from '@/utils/firebase-crashlytics';
import { Alert } from 'react-native';

/* POST /api/v1/logs */
async function saveDailyLog({
  data,
  onSuccess,
}: {
  data: DailyLogFormValues;
  onSuccess?: () => void;
}) {
  try {
    // 필수값 : date, mood, deviceId, version, timezone
    const success = await saveDailyLogToLocal(data);

    if (success) {
      void logDailyRecordSave();
      Alert.alert('저장 완료', '오늘 기록이 안전하게 저장되었습니다.', [
        {
          text: '확인',
          onPress: onSuccess,
        },
      ]);
    } else {
      Alert.alert(
        '저장 실패',
        `기록을 저장하는데에 문제가 생겼습니다. 다시 시도해주세요.`,
        [
          {
            text: '확인',
          },
        ],
      );
    }
  } catch (error) {
    // TODO: 서버 추가 후 로컬저장 vs 서버저장 문제인지 확인 필요
    console.log('saveDailyLog 에러', error);
  }
}

/* GET /api/v1/logs */
async function loadTodayDailyLog(date: string) {
  try {
    const result = await loadLocalDailyLogsForDateRange({
      startDate: date,
      timezone: DEFAULT_TIME_ZONE,
    });

    if (!result) {
      throw Error(`로컬 데이터 로드 오류 발생`);
    }

    if (result.daily_logs?.length === 0) {
      Alert.alert(
        '접근 오류',
        `${result.start_date}${result.end_date && `~${result.end_date}`} 저장된 정보가 없습니다.`,
        [
          {
            // TODO: 조회하는 날짜의 생성페이지로 전환 vs 뒤로가기
            text: '확인',
            onPress: () => {},
          },
        ],
      );
    }

    return result.daily_logs[0];
  } catch (error) {
    // TODO: 서버 연결시 로컬 vs 서버 문제인지 확인 필요
    recordNonFatalError(
      error,
      `${CRASHLYTICS_OPERATIONS.DAILY_LOG}.load-today`,
      CRASHLYTICS_STAGES.API,
    );
    console.log('loadTodayDailyLog 에러', error);
  }
}

/* PATCH /api/v1/logs */
async function updateDailyLog({
  data,
  date,
  onSuccess,
}: {
  data: UpdateGroup;
  date: string;
  onSuccess?: () => void;
}) {
  try {
    const success = await updateDailyLogToLocal({
      group: data,
      date,
      timezone: DEFAULT_TIME_ZONE,
    });

    if (success) {
      void logDailyRecordEdit();
      Alert.alert('수정 완료', '오늘 기록이 수정되었습니다.', [
        {
          text: '확인',
          onPress: onSuccess,
        },
      ]);
    } else {
      Alert.alert(
        '저장 실패',
        `기록을 저장하는데에 문제가 생겼습니다. 다시 시도해주세요.`,
        [
          {
            text: '확인',
          },
        ],
      );
    }
  } catch (error) {
    // TODO: 서버 추가 후 로컬저장 vs 서버저장 문제인지 확인 필요
    console.log('updateDailyLog 에러', error);
  }
}

/* GET /api/v1/logs/analysis */
async function loadAnalysisRecode(startDate: string, endDate: string) {
  try {
    const result = await loadLocalAnalysisData({
      startDate,
      endDate,
      timezone: DEFAULT_TIME_ZONE,
    });

    // console.log('result : ', result);

    if (!result) {
      throw Error(`분석 데이터 로드 오류 발생`);
    }

    return result;
  } catch (error) {
    recordNonFatalError(
      error,
      `${CRASHLYTICS_OPERATIONS.DAILY_LOG}.load-analysis`,
      CRASHLYTICS_STAGES.API,
    );
    console.log('loadAnalysisRecode 에러', error);
  }
}

// const response = await fetch('/api/daily-log', {
//   method: 'POST',
//   headers: { 'Content-Type': 'application/json' },
//   body: JSON.stringify(data),
// });
// const result = await response.json();
// return result;

export const dailyLogApi = {
  saveDailyLog,
  updateDailyLog,
  loadTodayDailyLog,
  loadAnalysisRecode,
};
