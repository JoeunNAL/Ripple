import { SQLiteStatement } from 'expo-sqlite';

export type NullableSQLiteStatement = null | SQLiteStatement;

export interface BaseTimestamp {
  created_at: number;
  updated_at: number;
}

export interface DeviceTable extends BaseTimestamp {
  id: string;
  user_id: string;
  device_model: string;
  os_version: string;
}

export interface UserTable extends BaseTimestamp {
  id: string;
  user_id: string;
  device_model: string;
  os_version: string;
}
