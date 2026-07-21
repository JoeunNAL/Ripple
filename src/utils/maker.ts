import uuid from 'react-native-uuid';

export function makeNewUUID() {
  return uuid.v4();
}
