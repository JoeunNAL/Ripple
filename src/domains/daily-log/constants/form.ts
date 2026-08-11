import type { InitialFormRecode, SleepTimeOfDay } from '../types/form';

// wheelPicker에서 표기되는 값 목록
export const YESTERDAY_KOREAN_TEXT = '어제';
export const TODAY_KOREAN_TEXT = '오늘';
export const AM_TEXT = 'AM';
export const PM_TEXT = 'PM';

export const DEFAULT_TIME_ZONE = 'Asia/Seoul';
export const DB_LOG_DATE_FORMAT = 'YYYY-MM-DD';

export const sleepLogDayOptions = [YESTERDAY_KOREAN_TEXT, TODAY_KOREAN_TEXT];
export const daypartOptions = [AM_TEXT, PM_TEXT];

// 수집 항목 중 총 수면시간은 DailyLogFormValue 인터페이스에 존재하지 않으므로 별도의 키를 정의
export const TOTAL_SLEEP_DURATION_CLIENT_KEY = 'totalSleepDuration';

// 지표별 데이터 저장 형태 (DB/시스템 타입 관점)
// 시간 관련 상수 및 UI 옵션
export const sleepTimeTickerConfig = {
  hour: 11,
  minute: 55,
  gap: 5,
};

export const formEvaluationCategory = [
  { key: 'controlLevel', label: '통제감' },
  { key: 'goalSatisfaction', label: '목표 달성 만족도' },
] as const;

export const initialSleepTimeState: SleepTimeOfDay = {
  dayOption: YESTERDAY_KOREAN_TEXT,
  hour: 0,
  minute: 0,
  daypart: PM_TEXT,
};

export const initialFormRecode: InitialFormRecode = {
  mood: null,
  sleepQuality: null,
  controlLevel: null,
  goalSatisfaction: null,
  utcBedTime: null,
  utcWakeTime: null,
};
