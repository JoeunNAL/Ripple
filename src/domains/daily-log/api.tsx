import { saveDailyLogToLocal } from '@/domains/daily-log/repository';
import { Alert } from 'react-native';
import { DailyLogFormValues } from './types/form';

/* POST /api/v1/logs */
async function saveDailyLog(data: DailyLogFormValues) {
  try {
    // 필수값 : date, mood, deviceId, version, timeZone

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
  saveDailyLog,
  updateDailyLog,
};
