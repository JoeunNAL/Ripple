import {
  ANALYTICS_EVENTS,
  setAnalyticsUserProperty,
} from '@/utils/firebase-analytics';
import { useEffect, useRef } from 'react';
import { Dimensions, PixelRatio } from 'react-native';

export function useScreenResolutionTracking() {
  const resolutionLogged = useRef(false);

  useEffect(() => {
    if (resolutionLogged.current) {
      return;
    }

    resolutionLogged.current = true;
    const { width, height } = Dimensions.get('screen');

    void setAnalyticsUserProperty(
      ANALYTICS_EVENTS.SCREEN_RESOLUTION,
      `${Math.round(width * PixelRatio.get())}x${Math.round(height * PixelRatio.get())}`,
    );
  }, []);
}
