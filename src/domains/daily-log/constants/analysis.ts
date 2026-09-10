// CSS 속성
export const DELTA_X = 6; // 막대 그래프 권장 수면시간 라인 이동 값
export const PAGE_PADDING_PX = 18;
export const CARD_HORIZONTAL_PADDING_PX = 14;
export const SUMMARY_ICON_SIZE = 32;

// 수면시간
export const SLEEP_LEGEND = {
  label: '',
  key: 'sleep',
  color: {
    main: '#ffd903',
    sub: '#fafd61',
  },
  icon: {
    name: 'moon-waning-crescent',
    color: '#6A5ACD',
    background: '#F0EEFF',
    size: SUMMARY_ICON_SIZE,
  },
} as const;

// 라인차트 리젠드 순서
export const LINE_CHART_LEGENDS = [
  {
    label: '기분',
    key: 'mood',
    color: {
      main: '#f6d500',
      sub: '#f9ef9f',
    },
    icon: {
      name: 'emoticon-happy-outline',
      color: '#4D8C45',
      background: '#EEF8E7',
      size: SUMMARY_ICON_SIZE,
    },
  },
  {
    label: '수면의 질',
    key: 'sleepQuality',
    color: {
      main: '#54C2B8',
      sub: '#b7f2ed',
    },
    icon: {
      name: 'bed-outline',
      color: '#3D91B8',
      background: '#EAF7FC',
      size: SUMMARY_ICON_SIZE,
    },
  },
  {
    label: '통제감',
    key: 'control',
    color: {
      main: '#404cbb',
      sub: '#c6c9e6',
    },
    icon: {
      name: 'tune-variant',
      color: '#D27C21',
      background: '#FFF4E2',
      size: SUMMARY_ICON_SIZE - 2,
    },
  },
  {
    label: '수행 만족도',
    key: 'goalSatisfaction',
    color: {
      main: '#e88a0f',
      sub: '#ffddaf',
    },
    icon: {
      name: 'bullseye-arrow',
      color: '#D88718',
      background: '#FFF1D9',
      size: SUMMARY_ICON_SIZE,
    },
  },
] as const;

export const lineChartSeries = LINE_CHART_LEGENDS.map((element, idx) => {
  return {
    yKey: element.key,
    key: element.key,
    label: element.label,
    threshold: {
      y: 3,
      aboveColor: element.color.main,
      belowColor: element.color.sub,
    },
    dot: {
      radius: 4,
      fill: element.color.main,
      stroke: '#ffffff',
    },
    curve: 'monotone' as const,
  };
});

// export const  = LINE_CHART_LEGENDS.map((element) => {

// })
