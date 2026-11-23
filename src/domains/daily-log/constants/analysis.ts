// CSS 속성
import { MindLogPalette } from '@/constants/theme';

export const DELTA_X = 6; // 막대 그래프 권장 수면시간 라인 이동 값
export const PAGE_PADDING_PX = 18;
export const CARD_HORIZONTAL_PADDING_PX = 14;
export const SUMMARY_ICON_SIZE = 32;

// 수면시간
export const SLEEP_LEGEND = {
  label: '',
  key: 'sleep',
  color: {
    main: MindLogPalette.primary,
    sub: MindLogPalette.primarySoft,
  },
  icon: {
    name: 'moon-waning-crescent',
    color: MindLogPalette.primary,
    background: MindLogPalette.primaryPale,
    size: SUMMARY_ICON_SIZE,
  },
} as const;

// 라인차트 리젠드 순서
export const LINE_CHART_LEGENDS = [
  {
    label: '기분',
    key: 'mood',
    color: {
      main: MindLogPalette.orange,
      sub: '#FFE7C2',
    },
    icon: {
      name: 'emoticon-happy-outline',
      color: MindLogPalette.orange,
      background: '#FFF8EC',
      size: SUMMARY_ICON_SIZE,
    },
  },
  {
    label: '수면의 질',
    key: 'sleepQuality',
    color: {
      main: MindLogPalette.blue,
      sub: '#dbedff',
    },
    icon: {
      name: 'bed-outline',
      color: MindLogPalette.blue,
      background: '#f3f9ff',
      size: SUMMARY_ICON_SIZE,
    },
  },
  {
    label: '통제감',
    key: 'control',
    color: {
      main: MindLogPalette.coral,
      sub: '#FFE0DA',
    },
    icon: {
      name: 'tune-variant',
      color: MindLogPalette.coral,
      background: '#FFF5F3',
      size: SUMMARY_ICON_SIZE - 2,
    },
  },
  {
    label: '수행 만족도',
    key: 'goalSatisfaction',
    color: {
      main: MindLogPalette.mint,
      sub: '#C9EDE3',
    },
    icon: {
      name: 'bullseye-arrow',
      color: MindLogPalette.mint,
      background: '#F0FAF7',
      size: SUMMARY_ICON_SIZE,
    },
  },
] as const;
