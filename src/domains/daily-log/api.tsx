import { saveDailyLogToLocal } from '@/domains/daily-log/repository';
import { Alert } from 'react-native';

export interface DailyLog {
  date: string; // '2024-06-01'
  moodScore: number;
  controlScale: number;
  goalSatisfaction: number;
  bedTime: string; // '2026-05-17T23:30:00Z' UTC ISO 8601 형식
  wakeTime: string; // '2026-05-17T23:30:00Z' UTC ISO 8601 형식
  sleepQuality: number;
  // deviceId: string;
  version: number;
  timeZone: string;
}

// 수집 항목 중 총 수면시간은 DailyLog 인터페이스에 존재하지 않으므로 별도의 키를 정의
export const totalSleepDurationKey = 'totalSleepDuration';

// TODO: 타입 확인 후 변경
const dummyData = [
  {
    date: '2024-06-01',
    mood: 3,
    sleepQuality: 4,
    control: 2,
    goalSatisfaction: 5,
    bedTime: '23:00',
    wakeTime: '07:00', // '2026-05-17T23:30:00Z' UTC ISO 8601 형식으로 변경
    sleepDuration: '8시간 0분',
  },
  {
    date: '2024-06-02',
    mood: 4,
    sleepQuality: 3,
    control: 4,
    goalSatisfaction: 4,
    bedTime: '00:00',
    wakeTime: '06:00',
    sleepDuration: '6시간 0분',
  },
];

// 오늘의 기록 조회
async function fetchTodayLog(date: string) {
  return dummyData[1];
}

// 목록 조회 : 기간 입력
async function fetchDailyLogs(date: string) {
  return dummyData;
}

/* POST /api/v1/logs */
async function saveDailyLog(data: DailyLog) {
  try {
    // 필수값 : date, moodScore, deviceId, version, timeZone

    // console.log('Saving daily log with data:', data);

    const success = await saveDailyLogToLocal(data);

    if (success) {
      Alert.alert('저장 완료', '오늘 기록이 안전하게 저장되었습니다.', [
        {
          text: '확인',
          // onPress: () => router.replace('/'),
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
    // TODO: 로컬저장 vs 서버저장 문제인지 확인 필요
    console.log('saveDailyLog 에러', error);
  }
}

async function updateDailyLog(
  id: string,
  data: {
    date: string;
    mood: number;
    sleepQuality: number;
    control: number;
    goalSatisfaction: number;
    bedTime: string;
    wakeTime: string;
  },
) {
  console.log(`Updating daily log ${id} with data:`, data);
}

// const response = await fetch('/api/daily-log', {
//   method: 'POST',
//   headers: { 'Content-Type': 'application/json' },
//   body: JSON.stringify(data),
// });
// const result = await response.json();
// return result;

export const dailyLogApi = {
  fetchTodayLog,
  fetchDailyLogs,
  saveDailyLog,
  updateDailyLog,
};
