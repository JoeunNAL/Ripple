import { databaseName } from '@/database/initialize-database';
import {
  CRASHLYTICS_OPERATIONS,
  CRASHLYTICS_STAGES,
  recordNonFatalError,
} from '@/utils/firebase-crashlytics';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

export async function exportDatabase() {
  try {
    const dbFile = new File(Paths.document, 'SQLite', databaseName);

    if (!dbFile.exists) {
      alert('공유할 DB 파일이 존재하지 않습니다.');
      return;
    }

    const isAvailable = await Sharing.isAvailableAsync();

    if (isAvailable) {
      await Sharing.shareAsync(dbFile.uri);
    } else {
      alert('이 기기에서는 파일 공유를 지원하지 않습니다.');
    }
  } catch (error) {
    recordNonFatalError(
      error,
      `${CRASHLYTICS_OPERATIONS.DATABASE}.export`,
      CRASHLYTICS_STAGES.UTILITY,
    );
    console.error('DB 추출 오류 발생:', error);
  }
}
