import keys from '@/constants/key';
import { makeNewUUID } from './maker';
import secureStorage from './secure-storage';

export async function setNewDeviceId() {
  const newId = makeNewUUID();
  await secureStorage.setItem(keys.deviceIdKey, newId);

  return newId;
}

export async function getDeviceId() {
  const id = await secureStorage.getItem(keys.deviceIdKey);
  return id || '';
}
