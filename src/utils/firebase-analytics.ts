import {
  getAnalytics,
  logEvent,
  logScreenView as logFirebaseScreenView,
} from '@react-native-firebase/analytics';
import { Platform } from 'react-native';

export const ANALYTICS_EVENTS = {
  APP_CONNECTION: 'app_connection',
  DAILY_RECORD_SAVE: 'daily_record_save',
  DAILY_RECORD_EDIT: 'daily_record_edit',
} as const;

type AnalyticsEventName =
  (typeof ANALYTICS_EVENTS)[keyof typeof ANALYTICS_EVENTS];

type AnalyticsEventParams = Record<string, string | number>;

// web을 제외한 플랫폼에서만 analytics 이벤트를 기록하도록 함
async function runAnalytics(label: string, action: () => void | Promise<void>) {
  if (Platform.OS === 'web') {
    return;
  }

  try {
    await action();
  } catch (error) {
    console.error(`Firebase ${label} analytics failed.`, error);
  }
}

export function logAnalyticsEvent(
  eventName: AnalyticsEventName,
  params?: AnalyticsEventParams,
) {
  return runAnalytics(eventName, () =>
    logEvent(getAnalytics(), eventName, params),
  );
}

export function logDailyRecordSave() {
  return logAnalyticsEvent(ANALYTICS_EVENTS.DAILY_RECORD_SAVE);
}

export function logDailyRecordEdit() {
  return logAnalyticsEvent(ANALYTICS_EVENTS.DAILY_RECORD_EDIT);
}

export function logScreenView(screenName: string) {
  return runAnalytics('screen view', () => {
    return logFirebaseScreenView(getAnalytics(), {
      screen_name: screenName,
      screen_class: screenName,
      path: screenName,
    });
  });
}
