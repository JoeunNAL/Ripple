import {
  databaseName,
  initializeDatabase,
} from '@/database/initialize-database';
import { useUserInit } from '@/domains/user/hooks/use-user-Init';
import { useColorScheme } from '@/hooks/use-color-scheme.web';
import '@/libs/dayjs';
import { Stack } from 'expo-router';
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from 'expo-router/react-navigation';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { Suspense } from 'react';

import { Text } from 'react-native';

import 'react-native-reanimated';

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <Suspense fallback={<Text>...로딩중</Text>}>
      <SQLiteProvider databaseName={databaseName} onInit={initializeDatabase}>
        <ThemeProvider
          value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}
        >
          <AppInnerContent />
          <StatusBar style="auto" />
        </ThemeProvider>
      </SQLiteProvider>
    </Suspense>
  );
}

function AppInnerContent() {
  const { isReady } = useUserInit();

  if (!isReady) return null;

  return (
    <Stack screenOptions={{ headerShown: true }}>
      <Stack.Screen name="(home)/index" options={{ headerShown: false }} />
    </Stack>
  );
}
