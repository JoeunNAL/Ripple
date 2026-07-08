import { DailyLog, totalSleepDurationKey } from '@/domains/daily-log/api';
import dayjs from 'dayjs';

// wheelPicker에서 표기되는 값 목록
export const sleepLogDayOptions = ['어제', '오늘'];
export const daypartOptions = ['AM', 'PM'];

// 수집 항목 명 (도메인 지표)
export enum MetricType {
  MOOD = 'mood', // 기분
  SLEEP_QUALITY = 'sleep_quality', // 수면의 질
  WAKE_UP_TIME = 'wake_up_time', // 기상시간
  BED_TIME = 'bed_time', // 취침시간
  TOTAL_SLEEP_DURATION = 'total_sleep_duration', // 총 수면시간
  CONTROL_LEVEL = 'control_level', // 통제감
  GOAL_SATISFACTION = 'goal_satisfaction', // 목표 수행 만족도
}

// 지표별 데이터 저장 형태 (DB/시스템 타입 관점)
export enum FieldDataType {
  STRING = 'string',
  NUMERIC = 'numeric',
}

// UI 입력 컴포넌트 타입 (서버와 동일한 명칭으로 유지)
export enum InputComponentType {
  FIVE_POINT_SCALE = 'five_point_scale', // 5점 척도 (기분, 수면의 질, 통제감, 만족도)
  TIME_PICKER = 'time_picker', // 특정 시각 선택 (기상/취침시간)
  DURATION_TEXT = 'duration_text', // 시간의 양/기간 조절 (총 수면시간)
  TEXT = 'text', // 텍스트 입력 기본형
}

export interface MetricConfig {
  id: number;
  type: MetricType;
  client_key: keyof DailyLog | typeof totalSleepDurationKey;
  label: string;
  value_type: FieldDataType;
  input_component: InputComponentType;
  is_active: boolean;
  description: string;
  unit: string | null;
  version: number;
  display_order: number;
}

// metric 테이블 항목 정의
export const metricConfigs: MetricConfig[] = [
  {
    id: 1,
    type: MetricType.MOOD,
    client_key: 'moodScore',
    label: '기분',
    value_type: FieldDataType.NUMERIC,
    input_component: InputComponentType.FIVE_POINT_SCALE,
    is_active: true,
    description: '오늘의 전반적인 기분을 5점 척도로 평가합니다.',
    unit: '점',
    version: 1,
    display_order: 1,
  },
  {
    id: 2,
    type: MetricType.SLEEP_QUALITY,
    client_key: 'sleepQuality',
    label: '수면의 질',
    value_type: FieldDataType.NUMERIC,
    input_component: InputComponentType.FIVE_POINT_SCALE,
    is_active: true,
    description: '어제 주무신 수면의 주관적인 만족도를 5점 척도로 평가합니다.',
    unit: '점',
    version: 1,
    display_order: 2,
  },
  {
    id: 3,
    type: MetricType.WAKE_UP_TIME,
    client_key: 'wakeTime',
    label: '기상시간',
    value_type: FieldDataType.STRING, // 날짜를 포함한 UTC ISO 8601 문자열
    input_component: InputComponentType.TIME_PICKER,
    is_active: true,
    description: '오늘 아침 침대에서 잠이 깬 실제 시각을 입력합니다.',
    unit: null,
    version: 1,
    display_order: 3,
  },
  {
    id: 4,
    type: MetricType.BED_TIME,
    client_key: 'bedTime',
    label: '취침시간',
    value_type: FieldDataType.STRING, // 날짜를 포함한 UTC ISO 8601 문자열
    input_component: InputComponentType.TIME_PICKER,
    is_active: true,
    description: '어젯밤 잠자리에 들기 위해 누운 시각을 입력합니다.',
    unit: null,
    version: 1,
    display_order: 4,
  },
  {
    id: 5,
    type: MetricType.TOTAL_SLEEP_DURATION,
    client_key: 'totalSleepDuration',
    label: '총 수면시간',
    value_type: FieldDataType.NUMERIC, // 분(Minute) 단위 환산 저장
    input_component: InputComponentType.DURATION_TEXT,
    is_active: true,
    description: '실제로 잠에 들었던 총 시간을 입력합니다.',
    unit: '분',
    version: 1,
    display_order: 5,
  },
  {
    id: 6,
    type: MetricType.CONTROL_LEVEL,
    client_key: 'controlScale',
    label: '통제감',
    value_type: FieldDataType.NUMERIC,
    input_component: InputComponentType.FIVE_POINT_SCALE,
    is_active: true,
    description:
      '오늘 하루 나의 행동과 환경을 스스로 통제했다고 느낀 정도를 평가합니다.',
    unit: '점',
    version: 1,
    display_order: 6,
  },
  {
    id: 7,
    type: MetricType.GOAL_SATISFACTION,
    client_key: 'goalSatisfaction',
    label: '목표 수행 만족도',
    value_type: FieldDataType.NUMERIC,
    input_component: InputComponentType.FIVE_POINT_SCALE,
    is_active: true,
    description:
      '오늘 계획하거나 설정한 목표의 달성 여부 및 만족도를 평가합니다.',
    unit: '점',
    version: 1,
    display_order: 7,
  },
];

// metric 관련 seed 데이터 생성 쿼리
export const insertQueries = metricConfigs.map(metric => {
  return `
    INSERT OR IGNORE INTO metric (id, created_at, updated_at, name, value_format, version, is_active, description, unit)
    VALUES (
      ${metric.id}, 
      ${dayjs().unix()},
      ${dayjs().unix()},
      '${metric.type}',
      '${metric.input_component}', 
      ${metric.version}, 
      ${metric.is_active ? 1 : 0},
      '${metric.description}', 
      ${metric.unit ? `'${metric.unit}'` : 'NULL'}
    );
  `;
});
