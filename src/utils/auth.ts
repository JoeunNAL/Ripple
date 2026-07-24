import keys from '@/constants/key';
import { makeNewUUID } from './maker';
import secureStorage from './secure-storage';

export async function setNewDeviceId() {
  const newId = makeNewUUID();
  await secureStorage.setItem(keys.DEVICE_ID_KEY, newId);

  return newId;
}

export async function getDeviceId() {
  const id = await secureStorage.getItem(keys.DEVICE_ID_KEY);
  return id || '';
}
