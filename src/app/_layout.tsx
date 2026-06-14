import {
  databaseName,
  initializeDatabase,
} from '@/database/initialize-database';
import { useColorScheme } from '@/hooks/use-color-scheme.web';
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from '@react-navigation/native';
import { Stack } from 'expo-router';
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
          <Stack screenOptions={{ headerShown: true }}>
            <Stack.Screen
              name="(home)/index"
              options={{ headerShown: false }}
            />
          </Stack>
          <StatusBar style="auto" />
        </ThemeProvider>
      </SQLiteProvider>
    </Suspense>
  );
}
