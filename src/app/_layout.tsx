import LoadingScreen from '@/components/loading-screen';
import PageHeader from '@/components/page-header';
import {
  databaseName,
  initializeDatabase,
} from '@/database/initialize-database';
import { useUserInit } from '@/domains/user/hooks/use-user-Init';
import { useColorScheme } from '@/hooks/use-color-scheme.web';
import { useScreenResolutionTracking } from '@/hooks/use-screen-resolution-tracking';
import { useScreenTracking } from '@/hooks/use-screen-tracking';
import dayjs from '@/libs/dayjs';
import { useFonts } from 'expo-font';
import { Stack, usePathname, useRouter } from 'expo-router';
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from 'expo-router/react-navigation';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { Suspense } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Pressable, StyleSheet, View } from 'react-native';
// import { useColorScheme } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import 'react-native-reanimated';

export default function RootLayout() {
  const colorScheme = useColorScheme();
  useScreenResolutionTracking();
  const [fontsLoaded, fontError] = useFonts({
    'SUIT-Regular': require('../../assets/fonts/SUIT-Regular.ttf'),
    'SUIT-Medium': require('../../assets/fonts/SUIT-Medium.ttf'),
    'SUIT-SemiBold': require('../../assets/fonts/SUIT-SemiBold.ttf'),
    'SUIT-Bold': require('../../assets/fonts/SUIT-Bold.ttf'),
    'SUIT-ExtraBold': require('../../assets/fonts/SUIT-ExtraBold.ttf'),
  });

  if (fontError) {
    throw fontError;
  }

  if (!fontsLoaded) {
    return <LoadingScreen />;
  }

  return (
    <SafeAreaProvider>
      <Suspense fallback={<LoadingScreen />}>
        <SQLiteProvider databaseName={databaseName} onInit={initializeDatabase}>
          <ThemeProvider
            value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}
          >
            <AppInnerContent />
            <StatusBar style="auto" />
          </ThemeProvider>
        </SQLiteProvider>
      </Suspense>
    </SafeAreaProvider>
  );
}

function AppInnerContent() {
  const { isReady, initError, retry } = useUserInit();
  useScreenTracking();

  if (!isReady) {
    if (initError) {
      return (
        <View style={styles.initError}>
          <ThemedText style={styles.errorMessage}>
            일시적인 오류가 발생했습니다{'\n'}
            잠시 후 다시 시도하시거나,{'\n'}
            앱을 종료 후 재실행해 주세요.
          </ThemedText>
          <Pressable onPress={retry} accessibilityRole="button">
            <ThemedText style={styles.retryText}>다시 시도</ThemedText>
          </Pressable>
        </View>
      );
    }

    return <LoadingScreen />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: true,
        header: props => <AppHeader {...props} />,
      }}
    >
      <Stack.Screen name="(home)/index" options={{ headerShown: true }} />
    </Stack>
  );
}

const styles = StyleSheet.create({
  initError: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    padding: 24,
  },
  errorMessage: {
    textAlign: 'center',
    lineHeight: 22,
  },
  retryText: {
    color: '#1685A5',
    fontWeight: '700',
    padding: 8,
  },
});

function AppHeader({ navigation, route }: { navigation: any; route: any }) {
  const router = useRouter();
  const pathname = usePathname();

  const isHomePage = pathname === '/';

  const handleBack = () => {
    if (isHomePage) {
      router.replace('/');
      return;
    }

    if (navigation.canGoBack()) {
      navigation.goBack();
      return;
    }

    router.push('/');
  };

  const isAnalysisPage = pathname === '/analysis';
  const isEditPage = pathname.includes('/edit');
  const editDate = route?.params?.date;

  const title = isHomePage
    ? '오늘의 진행률'
    : isAnalysisPage
      ? '분석 결과'
      : isEditPage
        ? `${typeof editDate === 'string' ? `${dayjs(editDate).format('MM.DD')} ` : ''}기록 수정하기`
        : '오늘 기록하기';

  const subtitle = isHomePage
    ? '오늘의 기록 진행 상황을 확인해보세요.'
    : isAnalysisPage
      ? '이번 주의 수면과 감정 흐름을 한눈에 확인해보세요.'
      : '오늘의 감정과 수면을 정리해보세요.';

  // 왼쪽 아이콘 버튼
  const backLabel = isHomePage || isAnalysisPage ? '홈' : '뒤로';
  // 오른쪽 아이콘 버튼
  const linkLabel = isHomePage
    ? undefined
    : isAnalysisPage
      ? '기록하기'
      : '분석보기';

  const handleLinkPress = () => {
    if (isAnalysisPage) {
      const selectedDate =
        typeof route?.params?.date === 'string' && route.params.date
          ? route.params.date
          : dayjs().format('YYYY-MM-DD');

      router.push({
        pathname: '/recode/[date]/edit',
        params: { date: selectedDate },
      });
      return;
    }

    router.push({
      pathname: '/analysis',
      params: { date: dayjs().format('YYYY-MM-DD') },
    });
  };

  return (
    <PageHeader
      title={title}
      subtitle={subtitle}
      showBackButton={!isHomePage}
      backLabel={backLabel}
      linkLabel={linkLabel}
      onBack={handleBack}
      onLinkPress={handleLinkPress}
    />
  );
}
