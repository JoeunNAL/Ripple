import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import Colors from '@/constants/theme';
import FormLabel from '@/domains/daily-log/components/form-label';
import FormSectionDescription from '@/domains/daily-log/components/form-section-description';
import FormSubTitle from '@/domains/daily-log/components/form-sub-title';
import CompactSleepTimePicker from '@/domains/daily-log/components/sleep-time-picker';
import {
  DB_LOG_DATE_FORMAT,
  formEvaluationCategory,
} from '@/domains/daily-log/constants/form';
import { useDailyLogCreation } from '@/domains/daily-log/hooks/use-daily-log-creation';
import type {
  DayOption,
  Daypart,
  RecordPageMode,
} from '@/domains/daily-log/types/form';
import { useColorScheme } from '@/hooks/use-color-scheme';
import dayjs from 'dayjs';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useDailyLogEditing } from '../hooks/use-daily-log-editing';
import { useDailyLogForm } from '../hooks/use-daily-log-form';
import {
  convertUTCTimeToSleepTimePreview,
  formatSleepDuration,
} from '../utils';

export function DailyEntryForm({ mode }: { mode: RecordPageMode }) {
  const router = useRouter();
  const { date } = useLocalSearchParams<{ date: string }>();
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];

  const {
    ratings,
    bedTime,
    setBedTime,
    wakeTime,
    setWakeTime,
    completedCount,
    sleepDuration,
    changeRatingScore,
    applyUtcToSleepTime,
    changeDayOption,
    changeHour,
    changeMinute,
    changeDaypart,
    utcBedTime,
    utcWakeTime,
  } = useDailyLogForm();

  const isEditMode = mode === 'edit';
  const useSubmitHook = !isEditMode ? useDailyLogCreation : useDailyLogEditing;
  const hookValues = {
    ratings,
    sleepDuration,
    utcBedTime,
    utcWakeTime,
    bedTime,
    wakeTime,
  };

  const { handleSubmit } = useSubmitHook(
    !isEditMode
      ? hookValues
      : {
          ...hookValues,
          changeRatingScore,
          applyUtcToSleepTime,
          date: date ?? dayjs().tz().format(DB_LOG_DATE_FORMAT),
        },
  );

  const previewWakeTime = convertUTCTimeToSleepTimePreview(utcWakeTime);
  const previewBedTime = convertUTCTimeToSleepTimePreview(utcBedTime);

  const previewSleepDuration = formatSleepDuration(sleepDuration);

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <ThemedView style={[styles.header, { borderColor: theme.tint }]}>
        <ThemedText type="title" style={styles.headerTitle}>
          {mode === 'edit' ? '오늘 기록 수정하기' : '오늘 기록하기'}
        </ThemedText>
      </ThemedView>

      {/* 오늘의 기분 : 필수 입력 */}
      <ThemedView style={styles.moodCard}>
        <ThemedText type="subtitle" style={styles.moodTitle}>
          오늘의 기분
        </ThemedText>
        <ThemedText style={styles.moodDescription}>
          5점 척도로 오늘 하루의 감정을 기록해보세요.
        </ThemedText>
        <View style={styles.moodScoreGroup}>
          {Array.from({ length: 5 }, (_, index) => {
            const score = index + 1;
            return (
              <Pressable
                key={score}
                onPress={() => {
                  changeRatingScore('mood', score);
                }}
                style={({ pressed }) => [
                  styles.moodScoreBadge,
                  ratings.mood >= score
                    ? styles.moodScoreBadgeActive
                    : styles.moodScoreBadgeInactive,
                  pressed && styles.moodScoreBadgePressed,
                ]}
              >
                <ThemedText
                  style={[
                    styles.moodScoreText,
                    ratings.mood >= score
                      ? styles.moodScoreTextActive
                      : styles.moodScoreTextInactive,
                  ]}
                >
                  {score}
                </ThemedText>
              </Pressable>
            );
          })}
        </View>
      </ThemedView>

      {/* 수면 영역 */}
      <ThemedView style={styles.card}>
        <FormSubTitle>수면</FormSubTitle>
        <FormSectionDescription>
          어제 취침부터 오늘 기상까지의 수면 시간을 기록해주세요.
        </FormSectionDescription>
        <ThemedView style={styles.timeGuideCard}>
          <ThemedText style={styles.timeGuideLabel}>시간 표기 안내</ThemedText>
          <ThemedText style={styles.timeGuideText}>
            00:00 AM은 하루의 시작, 00:00 PM은 낮 12시를 의미해요.
          </ThemedText>
        </ThemedView>
        <View style={styles.timeFieldCard}>
          <View style={styles.timeFieldHeader}>
            <FormLabel>어제 취침 시간</FormLabel>
            <ThemedText style={styles.timeFieldValue}>
              {previewBedTime}
            </ThemedText>
          </View>
          <CompactSleepTimePicker
            hour={bedTime.hour}
            minute={bedTime.minute}
            dayOption={bedTime.dayOption}
            daypart={bedTime.daypart}
            onDayOptionChange={(value: DayOption) =>
              changeDayOption(setBedTime, value)
            }
            onHourChange={(value: number) => changeHour(setBedTime, value)}
            onMinuteChange={(value: number) => changeMinute(setBedTime, value)}
            onDaypartChange={(value: Daypart) =>
              changeDaypart(setBedTime, value)
            }
          />
        </View>
        <View style={styles.timeFieldCard}>
          <View style={styles.timeFieldHeader}>
            <FormLabel>오늘 기상 시간</FormLabel>
            <ThemedText style={styles.timeFieldValue}>
              {previewWakeTime}
            </ThemedText>
          </View>
          <CompactSleepTimePicker
            timeOnly
            hour={wakeTime.hour}
            minute={wakeTime.minute}
            dayOption={wakeTime.dayOption}
            daypart={wakeTime.daypart}
            onDayOptionChange={(value: DayOption) => {}}
            onHourChange={(value: number) => changeHour(setWakeTime, value)}
            onMinuteChange={(value: number) => changeMinute(setWakeTime, value)}
            onDaypartChange={(value: Daypart) =>
              changeDaypart(setWakeTime, value)
            }
          />
        </View>
        <ThemedView style={styles.durationCard}>
          <ThemedText style={styles.durationLabel}>추정 수면시간</ThemedText>
          <ThemedText style={styles.durationText}>
            {previewSleepDuration}
          </ThemedText>
        </ThemedView>

        <View style={styles.sleepQualityRow}>
          <FormLabel>수면의 질</FormLabel>
          <View style={styles.ratingScoreGroup}>
            {Array.from({ length: 5 }, (_, index) => {
              const score = index + 1;
              return (
                <Pressable
                  key={score}
                  onPress={() => changeRatingScore('sleepQuality', score)}
                  style={({ pressed }) => [
                    styles.ratingScoreBadge,
                    ratings.sleepQuality >= score
                      ? styles.ratingScoreBadgeActive
                      : styles.ratingScoreBadgeInactive,
                    pressed && styles.ratingScoreBadgePressed,
                  ]}
                >
                  <ThemedText
                    style={[
                      styles.ratingScoreText,
                      ratings.sleepQuality >= score
                        ? styles.ratingScoreTextActive
                        : styles.ratingScoreTextInactive,
                    ]}
                  >
                    {score}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ThemedView>

      {/* 만족감 */}
      <ThemedView style={styles.card}>
        <FormSubTitle>만족감</FormSubTitle>
        <FormSectionDescription>
          오늘 하루를 내 뜻대로 잘 이끌었는지 체크해 보세요.
        </FormSectionDescription>
        {formEvaluationCategory.map(item => (
          <View key={item.key} style={styles.ratingItemRow}>
            <FormLabel>{item.label}</FormLabel>
            <View style={styles.ratingScoreGroup}>
              {Array.from({ length: 5 }, (_, index) => {
                const score = index + 1;
                return (
                  <Pressable
                    key={score}
                    onPress={() => changeRatingScore(item.key, score)}
                    style={({ pressed }) => [
                      styles.ratingScoreBadge,
                      ratings[item.key] >= score
                        ? styles.ratingScoreBadgeActive
                        : styles.ratingScoreBadgeInactive,
                      pressed && styles.ratingScoreBadgePressed,
                    ]}
                  >
                    <ThemedText
                      style={[
                        styles.ratingScoreText,
                        ratings[item.key] >= score
                          ? styles.ratingScoreTextActive
                          : styles.ratingScoreTextInactive,
                      ]}
                    >
                      {score}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))}
      </ThemedView>

      <ThemedText style={styles.progressSummary}>
        {completedCount}/5 항목을 채웠어요. 편안하게 하루를 되돌아보세요.
      </ThemedText>

      <Pressable
        onPress={handleSubmit}
        style={({ pressed }) => [
          styles.submitButton,
          pressed && styles.submitButtonPressed,
        ]}
      >
        <ThemedText type="subtitle" style={styles.submitText}>
          {mode === 'edit' ? '수정 완료' : '기록 저장'}
        </ThemedText>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    padding: 20,
    gap: 18,
  },
  header: {
    borderBottomWidth: 1,
    paddingBottom: 16,
    marginBottom: 8,
  },
  backButton: {
    paddingVertical: 4,
    marginBottom: 8,
    backgroundColor: 'blue',
  },
  backText: {
    color: '#4B7B90',
  },
  headerTitle: {
    lineHeight: 40,
  },
  // 오늘의 기분 카드(강조 영역)
  moodCard: {
    borderRadius: 24,
    padding: 22,
    backgroundColor: '#EFF7FB',
    borderWidth: 1.5,
    borderColor: '#C7E7F2',
    gap: 14,
  },
  moodTitle: {
    color: '#1B4965',
    marginBottom: 4,
  },
  moodDescription: {
    color: '#5B6670',
    lineHeight: 20,
    marginBottom: 6,
  },
  moodScoreGroup: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'center',
    marginTop: 6,
  },
  moodScoreBadge: {
    width: 50,
    height: 50,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moodScoreBadgeActive: {
    backgroundColor: '#4B7B90',
  },
  moodScoreBadgeInactive: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#B0D4E6',
  },
  moodScoreBadgePressed: {
    opacity: 0.85,
  },
  moodScoreText: {
    fontSize: 18,
    fontWeight: '700',
  },
  moodScoreTextActive: {
    color: '#FFFFFF',
  },
  moodScoreTextInactive: {
    color: '#4B7B90',
  },
  // 통일된 평가 항목 스타일(수면의 질, 통제감, 목표 달성 만족도)
  ratingItemRow: {
    gap: 10,
    marginBottom: 6,
  },
  ratingScoreGroup: {
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',
  },
  ratingScoreBadge: {
    width: 50,
    height: 50,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ratingScoreBadgeActive: {
    backgroundColor: '#C7E7F2',
  },
  ratingScoreBadgeInactive: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.2,
    borderColor: '#D5E4EE',
  },
  ratingScoreBadgePressed: {
    opacity: 0.85,
  },
  ratingScoreText: {
    fontSize: 18,
    fontWeight: '700',
  },
  ratingScoreTextActive: {
    color: '#1B4965',
  },
  ratingScoreTextInactive: {
    color: '#718096',
  },
  // 섹션 구분용 카드
  card: {
    borderRadius: 20,
    padding: 18,
    backgroundColor: '#ffffff',
    shadowColor: '#000000',
    shadowOpacity: 0.06,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
    gap: 14,
  },
  // 수면의 질
  sleepQualityRow: {
    gap: 10,
    marginTop: 4,
  },
  timeGuideCard: {
    borderRadius: 14,
    padding: 12,
    backgroundColor: '#F4FAFD',
    borderWidth: 1,
    borderColor: '#D9EBF3',
    gap: 4,
  },
  timeGuideLabel: {
    color: '#4B7B90',
    fontSize: 13,
    fontWeight: '700',
  },
  timeGuideText: {
    color: '#5B6670',
    fontSize: 13,
    lineHeight: 18,
  },
  timeFieldCard: {
    borderRadius: 16,
    padding: 12,
    backgroundColor: '#FCFEFF',
    borderWidth: 1,
    borderColor: '#E8F2F7',
    gap: 10,
  },
  timeFieldHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  timeFieldValue: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: '#E9F4FB',
    color: '#4B7B90',
    fontSize: 12,
    fontWeight: '600',
  },
  // 추정 수면시간
  durationCard: {
    marginTop: 6,
    borderRadius: 14,
    padding: 14,
    backgroundColor: '#E9F4FB',
    alignItems: 'center',
    gap: 6,
  },
  durationLabel: {
    color: '#4B7B90',
    fontSize: 14,
    fontWeight: '600',
  },
  durationText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#163450',
  },
  // 진행 요약
  progressSummary: {
    marginTop: 6,
    color: '#4B5763',
    fontSize: 15,
    textAlign: 'center',
  },
  // 제출 버튼
  submitButton: {
    marginTop: 8,
    borderRadius: 16,
    paddingVertical: 16,
    backgroundColor: '#4B7B90',
    alignItems: 'center',
  },
  submitButtonPressed: {
    opacity: 0.85,
  },
  submitText: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '700',
  },
});
