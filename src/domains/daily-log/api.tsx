import {
  saveDailyLogToLocal,
  updateDailyLogToLocal,
} from '@/domains/daily-log/repository';
import { Alert } from 'react-native';
import { DEFAULT_TIME_ZONE } from './constants/form';
import { DailyLogFormValues, UpdateGroup } from './types/form';

/* POST /api/v1/logs */
async function saveDailyLog(data: DailyLogFormValues) {
  try {
    // 필수값 : date, mood, deviceId, version, timezone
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

/* PATCH /api/v1/logs */
async function updateDailyLog(data: UpdateGroup, date: string) {
  try {
    const success = await updateDailyLogToLocal({
      group: data,
      date,
      timezone: DEFAULT_TIME_ZONE,
    });

    if (success) {
      Alert.alert('수정 완료', '오늘 기록이 수정되었습니다.', [
        {
          text: '확인',
          // TODO: 이전 화면으로 리다이렉트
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
    console.log('updateDailyLog 에러', error);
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
};
