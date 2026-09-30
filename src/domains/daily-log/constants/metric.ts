import { MetricName } from '@/domains/daily-log/types/key';
import {
  FieldDataType,
  InputComponentType,
  MetricConfig,
} from '@/domains/daily-log/types/table';

export const WAKE_TIME_CLIENT_KEY = 'wakeTime';
export const BED_TIME_CLIENT_KEY = 'bedTime';
export const TOTAL_SLEEP_DURATION_CLIENT_KEY = 'totalSleepDuration';

// metric 테이블 항목 정의
export const metricConfigs: MetricConfig[] = [
  {
    id: 1,
    type: MetricName.MOOD,
    client_key: 'mood',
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
    type: MetricName.SLEEP_QUALITY,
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
    type: MetricName.WAKE_TIME,
    client_key: WAKE_TIME_CLIENT_KEY,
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
    type: MetricName.BED_TIME,
    client_key: BED_TIME_CLIENT_KEY,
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
    type: MetricName.TOTAL_SLEEP_DURATION,
    client_key: TOTAL_SLEEP_DURATION_CLIENT_KEY,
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
    type: MetricName.CONTROL_LEVEL,
    client_key: 'controlLevel',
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
    type: MetricName.GOAL_SATISFACTION,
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

// metric id로 조회
export const metricIdMap = metricConfigs.reduce<Record<number, MetricConfig>>(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {},
);

// metric client key로 조회
export const metricClientKeyMap = new Map(
  metricConfigs.map(metric => [metric.client_key, metric]),
);
