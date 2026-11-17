import { Alert } from 'react-native';

export function validateDailyLogSubmission({
  mood,
  hasExistingMood,
  sleepDuration,
  onSubmit,
}: {
  mood: number | null;
  hasExistingMood: boolean;
  sleepDuration: number | null;
  onSubmit: () => void;
}) {
  if (!hasExistingMood && !mood) {
    Alert.alert('', '오늘의 기분을 선택해주세요.', [
      {
        text: '확인',
      },
    ]);
    return;
  }

  if (sleepDuration !== null && sleepDuration < 0) {
    Alert.alert('', '수면시간을 다시 선택해주세요.', [
      {
        text: '확인',
      },
    ]);
    return;
  }

  if (sleepDuration === 0) {
    Alert.alert('', '0시간으로 수면 기록을 저장하시겠습니까?', [
      {
        text: '확인',
        onPress: onSubmit,
      },
      {
        text: '다시 설정',
        onPress: () => {},
      },
    ]);
    return;
  }

  onSubmit();
}
