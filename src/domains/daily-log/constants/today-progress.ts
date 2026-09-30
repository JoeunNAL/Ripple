import { MetricName } from '@/domains/daily-log/types/key';

export const todayProgressConfig = [
  { label: '오늘의 기분', value: '기분 체크', key: MetricName.MOOD },
  {
    label: '취침 · 기상 시간',
    value: '수면량 확인',
    key: MetricName.TOTAL_SLEEP_DURATION,
  },
  {
    label: '수면의 질',
    value: '휴식의 깊이',
    key: MetricName.SLEEP_QUALITY,
  },
  { label: '통제감', value: '오늘의 안정감', key: MetricName.CONTROL_LEVEL },
  {
    label: '목표 달성 만족도',
    value: '완성도 체감',
    key: MetricName.GOAL_SATISFACTION,
  },
];
