import { logScreenView } from '@/utils/firebase-analytics';
import { useSegments } from 'expo-router';
import { useEffect } from 'react';

function getRoutePattern(segments: string[]) {
  const route = segments
    .filter(segment => !segment.startsWith('(') && segment !== 'index')
    .join('/');

  return route ? `/${route}` : '/';
}

export function useScreenTracking() {
  const segments = useSegments();
  const screenName = getRoutePattern(segments);

  useEffect(() => {
    void logScreenView(screenName);
  }, [screenName]);
}
