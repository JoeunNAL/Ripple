import { databaseName } from '@/database/initialize-database';
import { File, Paths } from 'expo-file-system';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import Colors from '@/constants/theme';
import { DB_LOG_DATE_FORMAT } from '@/domains/daily-log/constants/form';
import { useDailyProgress } from '@/domains/daily-log/hooks/use-daily-progress';
import { MetricName } from '@/domains/daily-log/types/key';
import dayjs from 'dayjs';
import * as Sharing from 'expo-sharing';

// import { useColorScheme } from '@/hooks/use-color-scheme';

export const todayProgressConfig = [
  { label: '오늘의 기분', value: '기분 체크', key: MetricName.MOOD },
  {
    label: '합산 수면시간',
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
    value: '완료 감각',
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

  const { totalCount, completedItemCount, activeMetricProgress } =
    useDailyProgress();

  return (
    <ScrollView style={[styles.page, { backgroundColor: theme.background }]}>
      <View style={styles.container}>
        <ThemedText type="title" style={styles.title}>
          오늘의 진행률
        </ThemedText>
        <ThemedView style={styles.statusCard}>
          <View style={styles.statusTop}>
            <ThemedText type="subtitle" style={styles.cardTitle}>
              오늘의 데이터
            </ThemedText>
            <ThemedText style={styles.cardBadge}>
              {completedItemCount}/{totalCount} 완료
            </ThemedText>
          </View>
          <ThemedText style={styles.cardHint}>
            오늘 입력해야 할 항목이 얼마나 채워졌는지 한눈에 확인해보세요.
          </ThemedText>
          {todayProgressConfig.map((item, index) => (
            <View key={item.label} style={styles.statRow}>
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
        </ThemedView>

        <Pressable
          style={[styles.primaryButton, { backgroundColor: theme.tint }]}
          onPress={() =>
            router.push({
              pathname: '/recode/[date]/edit',
              params: { date: dayjs().format(DB_LOG_DATE_FORMAT) },
            })
          }
        >
          <ThemedText type="subtitle" style={styles.buttonText}>
            오늘 기록 수정하기
          </ThemedText>
        </Pressable>

        <View style={styles.actionRow}>
          <Pressable
            style={[styles.secondaryButton, { borderColor: theme.tint }]}
            onPress={() => router.push('/recode/new')}
          >
            <ThemedText
              type="subtitle"
              style={[styles.secondaryText, { color: theme.tint }]}
            >
              기록하기
            </ThemedText>
          </Pressable>
          <Pressable
            style={[styles.secondaryButton, { borderColor: theme.tint }]}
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
      </View>

      <View>
        {/* 개발용 파일 추출 임시 버튼 */}
        <Pressable onPress={exportDatabase}>
          <Text>💾 컴퓨터로 DB 파일 보내기</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
  },
  container: {
    padding: 20,
    paddingTop: 70,
    gap: 18,
  },
  title: {
    marginBottom: 8,
  },
  statusCard: {
    borderRadius: 24,
    padding: 20,
    backgroundColor: '#ffffff',
    shadowColor: '#000000',
    shadowOpacity: 0.05,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 12 },
    elevation: 5,
    gap: 14,
  },
  statusTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  cardTitle: {
    letterSpacing: 0.2,
  },
  cardBadge: {
    backgroundColor: '#EAF6FC',
    color: '#0F4C70',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    overflow: 'hidden',
    fontSize: 14,
  },
  cardHint: {
    color: '#5B6670',
    lineHeight: 22,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#CBD5E1',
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
  },
  statValue: {
    color: '#7A8790',
    fontSize: 14,
    marginTop: 2,
  },
  primaryButton: {
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  buttonText: {
    color: '#ffffff',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
  },
  secondaryButton: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 1,
    backgroundColor: '#ffffff',
  },
  secondaryText: {
    fontWeight: '700',
  },
});
