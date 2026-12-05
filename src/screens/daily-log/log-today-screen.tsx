import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { MindLogPalette } from '@/constants/theme';
import { TodayDataCard } from '@/domains/daily-log/components/today-progress/today-data-card';
import { TodayProgressBadge } from '@/domains/daily-log/components/today-progress/today-progress-badge';
import { TodayProgressFooter } from '@/domains/daily-log/components/today-progress/today-progress-footer';
import { DB_LOG_DATE_FORMAT } from '@/domains/daily-log/constants/form';
import { useDailyProgress } from '@/domains/daily-log/hooks/use-daily-progress';
import dayjs from 'dayjs';
// import RippleLogo from '@/components/icon/logo';
// import { exportDatabase } from '@/utils/export-database';
// import { useColorScheme } from '@/hooks/use-color-scheme';

export default function LogTodayScreen() {
  const router = useRouter();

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
            style={[
              styles.recordButton,
              { backgroundColor: MindLogPalette.primary },
            ]}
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
            style={[
              styles.analysisButton,
              { borderColor: MindLogPalette.primary },
            ]}
            onPress={() =>
              router.push({
                pathname: '/analysis',
                params: { date: dayjs().format(DB_LOG_DATE_FORMAT) },
              })
            }
          >
            <ThemedText
              type="subtitle"
              style={[
                styles.secondaryText,
                { color: MindLogPalette.primary },
              ]}
            >
              분석 보기
            </ThemedText>
          </Pressable>
        </View>

        <TodayProgressFooter />

        {/* <RippleLogo /> */}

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
    backgroundColor: MindLogPalette.pageBackground,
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
    color: MindLogPalette.mutedText,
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
    shadowColor: MindLogPalette.primary,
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
    backgroundColor: MindLogPalette.surface,
  },
  secondaryText: {
    fontWeight: '700',
  },
});
