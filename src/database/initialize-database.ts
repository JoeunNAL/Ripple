import { insertQueries } from '@/database/metric-table';
import {
  CRASHLYTICS_OPERATIONS,
  CRASHLYTICS_STAGES,
  recordNonFatalError,
} from '@/utils/firebase-crashlytics';
import * as SQLite from 'expo-sqlite';
import { type SQLiteDatabase } from 'expo-sqlite';

let sqliteDbInstance: null | SQLite.SQLiteDatabase = null;

export const databaseName = 'mind-log.db';

const statements = [
  // `DROP TABLE IF EXISTS user;`,
  // `DROP TABLE IF EXISTS device;`,
  `CREATE TABLE IF NOT EXISTS user (
    id TEXT PRIMARY KEY,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    deleted_at INTEGER,
    version INTEGER NOT NULL DEFAULT 1,
    is_anonymous INTEGER NOT NULL DEFAULT 1 CHECK (is_anonymous IN (0, 1)),
    is_synced INTEGER NOT NULL DEFAULT 0 CHECK (is_synced IN (0, 1)),
    last_synced_at INTEGER
  );`,
  `CREATE TABLE IF NOT EXISTS device (
    id TEXT PRIMARY KEY,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    user_id TEXT NOT NULL,
    os_version TEXT,
    device_model TEXT,
    FOREIGN KEY(user_id) REFERENCES user(id) ON DELETE CASCADE
  );`,
  // `CREATE TABLE IF NOT EXISTS user_setting (
  //   id INTEGER PRIMARY KEY AUTOINCREMENT,
  //   created_at INTEGER NOT NULL,
  //   updated_at INTEGER NOT NULL,
  //   deleted_at INTEGER,
  //   user_id TEXT NOT NULL UNIQUE,
  //   target_sleep_time INTEGER NOT NULL DEFAULT 480,
  //   FOREIGN KEY(user_id) REFERENCES user(id) ON DELETE CASCADE
  // );`,
  // `CREATE TABLE IF NOT EXISTS user_profile (
  //   id INTEGER PRIMARY KEY AUTOINCREMENT,
  //   created_at INTEGER NOT NULL,
  //   updated_at INTEGER NOT NULL,
  //   deleted_at INTEGER,
  //   user_id TEXT NOT NULL UNIQUE,
  //   nickname TEXT NOT NULL,
  //   birth_date INTEGER,
  //   gender TEXT NOT NULL DEFAULT 'none' CHECK (gender IN ('male', 'female', 'none')),
  //   FOREIGN KEY(user_id) REFERENCES user(id) ON DELETE CASCADE
  // );`,
  `CREATE TABLE IF NOT EXISTS metric (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    name TEXT NOT NULL UNIQUE,
    value_format TEXT NOT NULL CHECK (value_format IN ('time_picker', 'duration_text', 'five_point_scale', 'text')),
    version INTEGER NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
    description TEXT,
    unit TEXT
  );`,
  // `update metric set name = 'wake_time' where name = 'wake_up_time'`,
  `CREATE TABLE IF NOT EXISTS daily_log (
    id TEXT PRIMARY KEY,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    metric_id INTEGER NOT NULL,
    date TEXT NOT NULL,
    timezone TEXT,
    value_string TEXT,
    value_numeric INTEGER,
    user_id TEXT NOT NULL,
    device_id TEXT NOT NULL,
    is_synced INTEGER NOT NULL DEFAULT 0 CHECK (is_synced IN (0, 1)),
    FOREIGN KEY(metric_id) REFERENCES metric(id),
    FOREIGN KEY(user_id) REFERENCES user(id) ON DELETE CASCADE,
    FOREIGN KEY(device_id) REFERENCES device(id) ON DELETE CASCADE,
    CONSTRAINT uq_user_date_metric UNIQUE(user_id, date, metric_id)
  );`,
  ...insertQueries,
];

export async function initializeDatabase(db: SQLiteDatabase): Promise<void> {
  try {
    // 개발용 메트릭 초기화 코드
    // await db.execAsync('DROP TABLE IF EXISTS METRIC;');

    await db.withTransactionAsync(async () => {
      for (const statement of statements) {
        await db.execAsync(statement);
      }
    });

    // const result = await db.getAllAsync(`select name from metric`);
    // result.forEach(row => {
    //   console.log('metric row', row);
    // });

    // console.log('데이터베이스 초기화 완료...', db);
  } catch (error) {
    recordNonFatalError(
      error,
      `${CRASHLYTICS_OPERATIONS.DATABASE}.initialize`,
      CRASHLYTICS_STAGES.DATABASE,
    );
    console.error('Failed to initialize database:', error);
    throw error;
  }
}

export async function getDB() {
  // 실행 후 최초 1회만 DB 연결을 실행하기 위함
  if (!sqliteDbInstance) {
    let db: SQLite.SQLiteDatabase | null = null;

    try {
      db = await SQLite.openDatabaseAsync(databaseName);

      await db.execAsync('PRAGMA journal_mode = WAL');
      await db.execAsync('PRAGMA foreign_keys = ON');

      // PRAGMA 설정 성공 후, 데이터베이스 초기화 수행
      sqliteDbInstance = db;
    } catch (error) {
      if (db) {
        try {
          await db.closeSync();
        } catch (closeError) {
          console.error(
            'Failed to close database after initialization error:',
            closeError,
          );
        }
      }

      recordNonFatalError(
        error,
        `${CRASHLYTICS_OPERATIONS.DATABASE}.open`,
        CRASHLYTICS_STAGES.DATABASE,
      );
      throw error;
    }
  }

  return sqliteDbInstance;
}

export async function removeDB() {
  try {
    // 열려있는 db 변수가 있다면 먼저 종료
    if (sqliteDbInstance) {
      await sqliteDbInstance.closeSync();
    }

    // 삭제할 데이터베이스 파일 이름 지정
    await SQLite.deleteDatabaseAsync(databaseName);
    console.log('데이터베이스가 삭제되었습니다.');
  } catch (error) {
    recordNonFatalError(
      error,
      `${CRASHLYTICS_OPERATIONS.DATABASE}.remove`,
      CRASHLYTICS_STAGES.DATABASE,
    );
    console.error('DB 삭제 실패:', error);
  }
}

// export async function loadDB() {

// }
