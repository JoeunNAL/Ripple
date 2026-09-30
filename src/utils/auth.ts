import keys from '@/constants/key';
import { makeNewUUID } from '@/utils/maker';
import secureStorage from '@/utils/secure-storage';

// 사용자 정보

export async function getUserId() {
  const userInfo = await secureStorage.getItem(keys.USER_INFO_KEY);
  return JSON.parse(userInfo).id || '';
}

// 디바이스 정보

export async function setNewDeviceId() {
  const newId = makeNewUUID();
  await secureStorage.setItem(keys.DEVICE_ID_KEY, newId);

  return newId;
}

export async function getDeviceId() {
  const id = await secureStorage.getItem(keys.DEVICE_ID_KEY);
  return id || '';
}
