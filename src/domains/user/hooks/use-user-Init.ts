import keys from '@/constants/key';
import { createNewUser, searchLocalUser } from '@/domains/user/repository';
import { getDeviceId, setNewDeviceId } from '@/utils/auth';
import {
  CRASHLYTICS_OPERATIONS,
  CRASHLYTICS_STAGES,
  logBreadcrumb,
  recordNonFatalError,
} from '@/utils/firebase-crashlytics';
import secureStorage from '@/utils/secure-storage';
import * as Device from 'expo-device';
import { useEffect, useState } from 'react';

export function useUserInit() {
  const [isReady, setIsReady] = useState(false);
  const [initError, setInitError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    async function initUser() {
      setInitError(false);

      try {
        // 디바이스 체크
        let deviceId = await getDeviceId();

        if (!deviceId) {
          deviceId = await setNewDeviceId();
        }

        if (!deviceId) {
          throw new Error(`Device ID 생성 실패`);
        }

        // user 체크
        logBreadcrumb('user-init: search start');
        const user = await searchLocalUser(deviceId);
        logBreadcrumb(`user-init: search done found=${!!user}`);

        // user 정보 보안을 위해 secure-storage에 저장
        if (!!user) {
          await secureStorage.setItem(keys.USER_INFO_KEY, JSON.stringify(user));
        } else {
          // 익명 사용자 등록
          const deviceModel = Device.modelName || '';
          const osVersion = `${Device.osName || ''} ${Device.osVersion || ''}`;

          logBreadcrumb('user-init: create start');
          const newUser = await createNewUser({
            deviceId,
            version: 1,
            deviceModel,
            osVersion,
          });

          await secureStorage.setItem(
            keys.USER_INFO_KEY,
            JSON.stringify(newUser.data),
          );
        }

        setIsReady(true);
      } catch (error) {
        recordNonFatalError(
          error,
          `${CRASHLYTICS_OPERATIONS.USER}.init`,
          `${CRASHLYTICS_STAGES.HOOK}`,
        );

        setIsReady(false);
        setInitError(true);
        console.error('로컬 사용자 조회 실패:', error);
      }
    }

    initUser();
  }, [retryCount]);

  return {
    isReady,
    initError,
    retryCount,
    retry: () =>
      setRetryCount(count => {
        // console.log('retryCount:', count + 1);
        return count + 1;
      }),
  };
}
