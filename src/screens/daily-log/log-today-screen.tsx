import { databaseName } from '@/database/initialize-database';
import { File, Paths } from 'expo-file-system';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import Colors from '@/constants/theme';
import { TodayDataCard } from '@/domains/daily-log/components/today-progress/today-data-card';
import { TodayProgressFooter } from '@/domains/daily-log/components/today-progress/today-progress-footer';
import { DB_LOG_DATE_FORMAT } from '@/domains/daily-log/constants/form';
import { useDailyProgress } from '@/domains/daily-log/hooks/use-daily-progress';
import dayjs from 'dayjs';
import * as Sharing from 'expo-sharing';
import { TodayProgressBadge } from '../../domains/daily-log/components/today-progress/today-progress-badge';

// import { useColorScheme } from '@/hooks/use-color-scheme';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
// 개발용으로 추가
async function exportDatabase() {
  try {
    // DB파일 생성
    const dbFile = new File(Paths.document, 'SQLite', databaseName);

    if (!dbFile.exists) {
      alert('공유할 DB 파일이 존재하지 않습니다.');
      return;
    }

    // 쉐어링이 가능하다면 파일공유를 위한 native 팝업창 띄우기
    const isAvailable = await Sharing.isAvailableAsync();

    if (isAvailable) {
      await Sharing.shareAsync(dbFile.uri);
    } else {
      alert('이 기기에서는 파일 공유를 지원하지 않습니다.');
    }
  } catch (error) {
    console.error('DB 추출 오류 발생:', error);
  }
}

export default function LogTodayScreen() {
  const router = useRouter();
  const colorScheme = 'light';
  // TODO: 다크모드 색상 설정 후 변경
  // const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];

  const { totalCount, completedItemCount, activeMetricProgress, hasTodayData } =
    useDailyProgress();

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <View style={styles.container}>
        {/* 진행률 뱃지 및 문구 */}
        <View style={styles.progressHeader}>
          <View style={styles.intro}>
            <ThemedText style={styles.introDescription}>
              오늘 어떤 하루를 보내셨나요?{'\n'}
              매일 하루를 완성하고 조금씩 달라지는{'\n'}
              나를 확인해 보세요.
            </ThemedText>
          </View>
          <TodayProgressBadge
            completedItemCount={completedItemCount}
            totalCount={totalCount}
          />
        </View>

        {/* 진행리스트 */}
        <TodayDataCard activeMetricProgress={activeMetricProgress} />

        {/* 이동버튼 */}
        <View style={styles.actionButtons}>
          <Pressable
            style={[styles.recordButton, { backgroundColor: theme.tint }]}
            onPress={() =>
              hasTodayData
                ? router.push({
                    pathname: '/recode/[date]/edit',
                    params: { date: dayjs().format(DB_LOG_DATE_FORMAT) },
                  })
                : router.push('/recode/new')
            }
          >
            <ThemedText type="subtitle" style={styles.recordButtonText}>
              {hasTodayData ? '오늘 기록 수정하기' : '기록하기'}
            </ThemedText>
          </Pressable>
          <Pressable
            style={[styles.analysisButton, { borderColor: theme.tint }]}
            onPress={() =>
              router.push({
                pathname: '/analysis',
                params: { date: dayjs().format(DB_LOG_DATE_FORMAT) },
              })
            }
          >
            <ThemedText
              type="subtitle"
              style={[styles.secondaryText, { color: theme.tint }]}
            >
              분석 보기
            </ThemedText>
          </Pressable>
        </View>

        <TodayProgressFooter />

        {/* 개발용 파일 추출 임시 버튼 */}
        {/* <View>
          <Pressable onPress={exportDatabase}>
            <Text>💾 컴퓨터로 DB 파일 보내기</Text>
          </Pressable>
        </View> */}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#F8FBFD',
  },
  content: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    gap: 16,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  intro: {
    flex: 1,
    gap: 7,
    paddingHorizontal: 2,
  },
  introDescription: {
    color: '#71808A',
    fontSize: 16,
    lineHeight: 25,
    fontWeight: '500',
  },
  actionButtons: {
    gap: 8,
  },
  recordButton: {
    borderRadius: 16,
    minHeight: 52,
    paddingHorizontal: 18,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#087A99',
    shadowOpacity: 0.14,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  recordButtonText: {
    color: '#ffffff',
    textAlign: 'center',
  },
  analysisButton: {
    borderRadius: 16,
    minHeight: 48,
    paddingHorizontal: 18,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    backgroundColor: '#ffffff',
  },
  secondaryText: {
    fontWeight: '700',
  },
});
