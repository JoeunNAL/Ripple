import { getDB } from '@/database/initialize-database';
import { NewUserInfo } from '@/domains/user/types/register-user';
import {
  DeviceTable,
  NullableSQLiteStatement,
  UserTable,
} from '@/domains/user/types/table';
import {
  CRASHLYTICS_OPERATIONS,
  CRASHLYTICS_STAGES,
  recordNonFatalError,
} from '@/utils/firebase-crashlytics';
import dayjs from 'dayjs';
import uuid from 'react-native-uuid';

export async function createNewUser({
  deviceId,
  version,
  deviceModel,
  osVersion,
}: NewUserInfo) {
  // 메모리 누수 방지를 위한 사전 선언
  let userStatement: NullableSQLiteStatement = null;
  let deviceStatement: NullableSQLiteStatement = null;
  
  try {
    const db = await getDB();

    const newUserId = uuid.v4();
    const nowInSeconds = dayjs().unix();

    userStatement = await db.prepareAsync(
      `INSERT INTO user (
        id, created_at, updated_at, deleted_at, version, is_anonymous, is_synced, last_synced_at
      ) VALUES (
        $id, $created_at, $updated_at, $deleted_at, $version, $is_anonymous, $is_synced, $last_synced_at
      )`,
    );
    deviceStatement = await db.prepareAsync(
      `INSERT INTO device (
        id, created_at, updated_at, user_id, device_model, os_version
      ) VALUES (
        $id, $created_at, $updated_at, $user_id, $device_model, $os_version
      )`,
    );

    if (!userStatement || !deviceStatement) {
      throw new Error('SQL Statement 준비 중 에러 발생');
    }

    // user, device 테이블 생성 트랜젝션
    await db.withTransactionAsync(async () => {
      await userStatement!.executeAsync({
        $id: newUserId,
        $created_at: nowInSeconds,
        $updated_at: nowInSeconds,
        $deleted_at: null,
        $version: version,
        $is_anonymous: 1,
        $is_synced: 0,
        $last_synced_at: null,
      });
      await deviceStatement!.executeAsync({
        $id: deviceId,
        $created_at: nowInSeconds,
        $updated_at: nowInSeconds,
        $user_id: newUserId,
        $device_model: deviceModel,
        $os_version: osVersion,
      });
    });

    return {
      message: '로컬에 새 사용자가 등록되었습니다.',
      data: {
        id: newUserId,
        device_id: deviceId,
        created_at: nowInSeconds,
        // version,
        // is_anonymous: 1,
        // is_synced: 0,
      },
    };
  } catch (error) {
    recordNonFatalError(
      error,
      `${CRASHLYTICS_OPERATIONS.USER}.create`,
      CRASHLYTICS_STAGES.DATABASE,
    );
    console.log('createNewUser 에러', error);

    throw error;
  } finally {
    await userStatement?.finalizeAsync();
    await deviceStatement?.finalizeAsync();
  }
}

export async function searchLocalUser(deviceId: string) {
  let deviceStatement: NullableSQLiteStatement = null;
  let userStatement: NullableSQLiteStatement = null;
  
  try {
    const db = await getDB();

    deviceStatement = await db.prepareAsync(`
      SELECT id, user_id FROM device WHERE id = $device_id
    `);
    userStatement = await db.prepareAsync(`
      SELECT * FROM user WHERE id = $user_id
    `);

    const deviceResult = await deviceStatement.executeAsync<DeviceTable>({
      $device_id: deviceId,
    });

    const deviceFirstRow = await deviceResult.getFirstAsync();

    const userId = deviceFirstRow?.user_id;

    if (!userId) {
      return false;
    }

    const userResult = await userStatement.executeAsync<UserTable>({
      $user_id: userId,
    });
    const userFirstRow = await userResult.getFirstAsync();

    return userFirstRow;
  } catch (error) {
    recordNonFatalError(
      error,
      `${CRASHLYTICS_OPERATIONS.USER}.load`,
      CRASHLYTICS_STAGES.DATABASE,
    );
    console.log('searchLocalUser 에러', error);

    throw error;
  } finally {
    await deviceStatement?.finalizeAsync();
    await userStatement?.finalizeAsync();
  }
}
