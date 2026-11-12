import {
  getCrashlytics,
  log,
  recordError,
} from '@react-native-firebase/crashlytics';
import { Platform } from 'react-native';

// 중복 보고 방지를 위해 WeakSet을 사용하여 이미 보고된 오류를 추적
const reportedErrors = new WeakSet<object>();

export const CRASHLYTICS_OPERATIONS = {
  USER: 'user',
  DATABASE: 'database',
  DAILY_LOG: 'daily-log',
} as const;

export type CrashlyticsOperation =
  `${(typeof CRASHLYTICS_OPERATIONS)[keyof typeof CRASHLYTICS_OPERATIONS]}.${string}`;

export const CRASHLYTICS_STAGES = {
  DATABASE: 'database',
  REPOSITORY: 'repository',
  API: 'api',
  HOOK: 'hook',
  UTILITY: 'utility',
} as const;

function shouldSkipError(error: unknown) {
  if (!error || typeof error !== 'object') {
    return false;
  }

  const details = error as {
    code?: unknown;
    message?: unknown;
    name?: unknown;
  };
  const code =
    typeof details.code === 'string' ? details.code.toLowerCase() : '';
  const name =
    typeof details.name === 'string' ? details.name.toLowerCase() : '';
  const message =
    typeof details.message === 'string' ? details.message.toLowerCase() : '';

  return (
    name === 'aborterror' ||
    name === 'cancelederror' ||
    name === 'cancellederror' ||
    /cancel|abort|network|timeout|timed[\s_-]?out|offline|enotfound|econnreset|enetunreach|failed to fetch|fetch failed|connection lost/.test(
      `${code} ${message}`,
    )
  );
}

export function recordNonFatalError(
  error: unknown,
  operation: CrashlyticsOperation,
  stage: string,
  parameters?: Record<string, string>,
) {
  if (Platform.OS === 'web' || shouldSkipError(error)) {
    return;
  }

  const objectError =
    typeof error === 'object' && error !== null ? error : null;

  if (objectError && reportedErrors.has(objectError)) {
    return;
  }

  try {
    const crashlytics = getCrashlytics();
    const normalizedError =
      error instanceof Error ? error : new Error('Non-Error exception');

    log(
      crashlytics,
      `operation=${operation} stage=${stage} platform=${Platform.OS}${
        parameters ? ` parameters=${JSON.stringify(parameters)}` : ''
      }`,
    );
    recordError(crashlytics, normalizedError, operation);

    if (objectError) {
      reportedErrors.add(objectError);
    }
  } catch (reportingError) {
    console.error('Crashlytics error reporting failed.', reportingError);
  }
}

export function logBreadcrumb(message: string) {
  if (Platform.OS === 'web') return;
  try {
    log(getCrashlytics(), message);
  } catch {
    // 로그 실패는 무시
  }
}