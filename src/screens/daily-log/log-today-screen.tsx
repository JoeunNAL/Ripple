import { databaseName } from '@/database/initialize-database';
import { File, Paths } from 'expo-file-system';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import Colors from '@/constants/theme';
import { DB_LOG_DATE_FORMAT } from '@/domains/daily-log/constants/form';
import { useDailyProgress } from '@/domains/daily-log/hooks/use-daily-progress';
import { MetricName } from '@/domains/daily-log/types/key';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import dayjs from 'dayjs';
import * as Sharing from 'expo-sharing';

// import { useColorScheme } from '@/hooks/use-color-scheme';

export const todayProgressConfig = [
  { label: '오늘의 기분', value: '기분 체크', key: MetricName.MOOD },
  {
    label: '취침 · 기상 시간',
    value: '수면량 확인',
    key: MetricName.TOTAL_SLEEP_DURATION,
  },
  {
    label: '수면의 질',
    value: '휴식의 깊이',
    key: MetricName.SLEEP_QUALITY,
  },
  { label: '통제감', value: '오늘의 안정감', key: MetricName.CONTROL_LEVEL },
  {
    label: '목표 달성 만족도',
    value: '완성도 체감',
    key: MetricName.GOAL_SATISFACTION,
  },
];

// 개발용 임시 생성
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
        <View style={styles.progressHeader}>
          <View style={styles.intro}>
            {/* <ThemedText type="title" style={styles.introTitle}>
              오늘의 진행률
            </ThemedText> */}
            <ThemedText style={styles.introDescription}>
              오늘 어떤 하루를 보내셨나요?{'\n'}
              매일 하루를 완성하고 조금씩 달라지는{'\n'}
              나를 확인해 보세요.
            </ThemedText>
          </View>
          <View style={styles.progressBadge}>
            <ThemedText style={styles.progressCount}>
              {completedItemCount}/{totalCount}
            </ThemedText>
            <ThemedText style={styles.progressLabel}>완료</ThemedText>
          </View>
        </View>

        <ThemedView style={styles.statusCard}>
          <View style={styles.cardHeading}>
            <View style={styles.cardTitleRow}>
              <MaterialCommunityIcons
                name="chart-bar"
                size={22}
                color="#1685A5"
              />
              <ThemedText type="subtitle" style={styles.cardTitle}>
                오늘의 데이터
              </ThemedText>
            </View>
            <ThemedText style={styles.cardDescription}>
              오늘이 지나기 전에 남은 기록을 완성해 보세요.
            </ThemedText>
          </View>
          <View style={styles.statList}>
            {todayProgressConfig.map((item, index) => (
              <View
                key={item.label}
                style={[
                  styles.statRow,
                  index < todayProgressConfig.length - 1 &&
                    styles.statRowBorder,
                ]}
              >
                <View
                  style={[
                    styles.dot,
                    activeMetricProgress[item.key] && styles.dotFilled,
                  ]}
                />
                <View style={styles.statTextGroup}>
                  <ThemedText style={styles.statName}>{item.label}</ThemedText>
                  <ThemedText style={styles.statValue}>{item.value}</ThemedText>
                </View>
              </View>
            ))}
          </View>
        </ThemedView>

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
        <ThemedText style={styles.footerHint}>
          {/* 모든 항목을 입력하면 더 정확한 분석과 맞춤형 인사이트를 확인할 수
          있어요. */}
          모든 항목을 입력하면 더 정확한 분석이 가능해요.
        </ThemedText>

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
  introTitle: {
    color: '#16232D',
    fontSize: 27,
    lineHeight: 35,
  },
  introDescription: {
    // color: '#416f7c',
    color: '#71808A',
    fontSize: 16,
    lineHeight: 25,
    fontWeight: '500',
  },
  progressBadge: {
    width: 82,
    height: 82,
    borderRadius: 41,
    borderWidth: 4,
    borderColor: '#1685A5',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  progressCount: {
    color: '#1685A5',
    fontSize: 19,
    fontWeight: '700',
  },
  progressLabel: {
    color: '#1685A5',
    fontSize: 14,
    fontWeight: '600',
  },
  statusCard: {
    flex: 0,
    borderRadius: 24,
    padding: 18,
    paddingTop: 23,
    backgroundColor: '#ffffff',
    shadowColor: '#000000',
    shadowOpacity: 0.05,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 12 },
    elevation: 5,
    gap: 8,
  },
  cardHeading: {
    gap: 6,
    marginBottom: 5,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  cardTitle: {
    letterSpacing: 0.2,
    // color: '#263C49',
    // color: '#334150',
    color: '#436174',
  },
  cardDescription: {
    // color: '#7A8790',
    color: '#5B6670',
    fontSize: 14,
    lineHeight: 21,
  },
  statList: {
    flex: 0,
  },
  statRow: {
    // backgroundColor: 'pink',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    minHeight: 50,
    // paddingVertical: 7,
    paddingTop: 7,
    paddingBottom: 5,
  },
  statRowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E6EDF1',
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    marginLeft: 8,
  },
  dotFilled: {
    backgroundColor: '#4B7B90',
    borderColor: '#4B7B90',
  },
  statTextGroup: {
    flex: 1,
  },
  statName: {
    fontSize: 16,
    fontWeight: '500',
  },
  statValue: {
    color: '#646f77',
    fontSize: 14,
    marginTop: 2,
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
  footerHint: {
    color: '#7A8790',
    fontSize: 14,
    lineHeight: 18,
    textAlign: 'center',
    paddingHorizontal: 8,
  },
});
