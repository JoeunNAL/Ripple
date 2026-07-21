import * as SecureStore from 'expo-secure-store';

async function setItem(key: string, value: string) {
  await SecureStore.setItemAsync(key, value);
}

async function getItem(key: string) {
  let result = await SecureStore.getItemAsync(key);
  // console.log('key-', key, 'value-', result);

  return result || '';
}

async function removeItem(key: string) {
  await SecureStore.deleteItemAsync(key);
  // console.log(key, '지움');
}

const secureStorage = {
  getItem,
  removeItem,
  setItem,
};

export default secureStorage;
