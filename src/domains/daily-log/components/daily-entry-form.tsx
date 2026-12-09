import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MindLogPalette } from '@/constants/theme';
import FormLabel from '@/domains/daily-log/components/form-label';
import { FormProgressBar } from '@/domains/daily-log/components/form-progress-bar';
import FormSectionHeader from '@/domains/daily-log/components/form-section-header';
import CompactSleepTimePicker from '@/domains/daily-log/components/sleep-time-picker';
import SleepTimeResetButton from '@/domains/daily-log/components/sleep-time-reset-button';
import { formEvaluationCategory } from '@/domains/daily-log/constants/form';
import { useDailyLogCreation } from '@/domains/daily-log/hooks/use-daily-log-creation';
import { useDailyLogEditing } from '@/domains/daily-log/hooks/use-daily-log-editing';
import { useDailyLogForm } from '@/domains/daily-log/hooks/use-daily-log-form';
import type {
  DayOption,
  Daypart,
  RecordPageMode,
} from '@/domains/daily-log/types/form';
import {
  convertUTCTimeToSleepTimePreview,
  formatSleepDuration,
} from '@/domains/daily-log/utils';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

export function DailyEntryForm({ mode }: { mode: RecordPageMode }) {
  const {
    ratings,
    bedTime,
    setBedTime,
    wakeTime,
    setWakeTime,
    completedCount,
    totalCount,
    sleepDuration,
    userLocalDate,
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
    setBedTime,
    setWakeTime,
  };

  const { handleSubmit, resetBedTime, resetWakeTime } = useSubmitHook(
    !isEditMode
      ? hookValues
      : {
          ...hookValues,
          changeRatingScore,
          applyUtcToSleepTime,
        },
  );

  const previewWakeTime = convertUTCTimeToSleepTimePreview(
    utcWakeTime,
    userLocalDate,
  );
  const previewBedTime = convertUTCTimeToSleepTimePreview(
    utcBedTime,
    userLocalDate,
  );

  const previewSleepDuration = formatSleepDuration(sleepDuration);

  return (
    <ScrollView style={styles.scrollView} contentContainerStyle={styles.page}>
      {/* <ThemedView style={[styles.header, { borderColor: theme.tint }]}>
        <ThemedText type="title" style={styles.headerTitle}>
          {mode === 'edit'
            ? `${date && dayjs(date).format('MM.DD')} 기록 수정하기`
            : '오늘 기록하기'}
        </ThemedText>
      </ThemedView> */}

      {/* 오늘의 기분 : 필수 입력 */}
      <ThemedView style={styles.moodCard}>
        <FormSectionHeader
          title="오늘의 기분"
          description="오늘의 마음 상태를 5단계 중 선택해 주세요."
          titleStyle={{
            color: MindLogPalette.text,
          }}
        />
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
        <FormSectionHeader
          title="수면"
          description="취침부터 기상까지의 수면 시간을 기록해주세요."
        />
        <ThemedView style={styles.timeGuideCard}>
          <ThemedText style={styles.timeGuideLabel}>시간 표기 안내</ThemedText>
          <ThemedText style={styles.timeGuideText}>
            00:00 AM은 하루의 시작, 00:00 PM은 낮 12시를 의미해요.
          </ThemedText>
        </ThemedView>
        <View style={styles.timeFieldCard}>
          <View style={styles.timeFieldHeader}>
            <FormLabel>취침 시간</FormLabel>
            <SleepTimeResetButton onPress={resetBedTime} />
          </View>
          <ThemedText style={styles.timeFieldValue}>
            {previewBedTime}
          </ThemedText>
          <CompactSleepTimePicker
            hour={bedTime.hour ?? 0}
            minute={bedTime.minute ?? 0}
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
            <FormLabel>기상 시간</FormLabel>
            <SleepTimeResetButton onPress={resetWakeTime} />
          </View>
          <ThemedText style={styles.timeFieldValue}>
            {previewWakeTime}
          </ThemedText>
          <CompactSleepTimePicker
            timeOnly
            hour={wakeTime.hour ?? 0}
            minute={wakeTime.minute ?? 0}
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
        <ThemedView
          style={[
            styles.durationCard,
            typeof previewSleepDuration !== 'string' &&
              styles.durationCardPrompt,
          ]}
        >
          <ThemedText style={styles.durationLabel}>추정 수면시간</ThemedText>
          <ThemedText
            style={[
              styles.durationText,
              typeof previewSleepDuration !== 'string' &&
                styles.durationPromptText,
            ]}
          >
            {previewSleepDuration ?? '취침·기상 시간을 입력해 주세요.'}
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
        <FormSectionHeader
          title="만족감"
          description="오늘 하루를 내 뜻대로 잘 이끌었는지 체크해 보세요."
          marginBottom={8}
        />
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

      <View style={styles.progressSummary}>
        <FormProgressBar
          completedCount={completedCount}
          totalCount={totalCount}
        />
        <ThemedText style={styles.progressSummaryHint}>
          모든 항목을 입력하면 더 정확한 분석이 가능해요.
        </ThemedText>
      </View>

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
  scrollView: {
    backgroundColor: MindLogPalette.pageBackground,
  },
  page: {
    padding: 20,
    gap: 18,
  },
  backButton: {
    paddingVertical: 4,
    marginBottom: 8,
  },
  backText: {
    color: MindLogPalette.primary,
  },
  // 오늘의 기분 카드(강조 영역)
  moodCard: {
    borderRadius: 24,
    padding: 22,
    backgroundColor: MindLogPalette.surface,
    borderWidth: 1.5,
    borderColor: MindLogPalette.primaryMedium,
    gap: 12,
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
    backgroundColor: MindLogPalette.primary,
  },
  moodScoreBadgeInactive: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: MindLogPalette.primaryMedium,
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
    color: MindLogPalette.primary,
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
    backgroundColor: MindLogPalette.primaryStrong,
  },
  ratingScoreBadgeInactive: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: MindLogPalette.primaryMedium,
  },
  ratingScoreBadgePressed: {
    opacity: 0.85,
  },
  ratingScoreText: {
    fontSize: 18,
    fontWeight: '700',
  },
  ratingScoreTextActive: {
    color: MindLogPalette.primaryPale,
  },
  ratingScoreTextInactive: {
    color: MindLogPalette.mutedText,
  },
  // 섹션 구분용 카드
  card: {
    borderRadius: 20,
    padding: 18,
    paddingTop: 25,
    backgroundColor: MindLogPalette.surface,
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
    backgroundColor: MindLogPalette.primaryPale,
    borderWidth: 1,
    borderColor: MindLogPalette.primarySoft,
    gap: 4,
  },
  timeGuideLabel: {
    color: MindLogPalette.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  timeGuideText: {
    color: MindLogPalette.mutedText,
    fontSize: 13,
    lineHeight: 18,
  },
  timeFieldCard: {
    borderRadius: 16,
    padding: 12,
    // backgroundColor: MindLogPalette.primaryPale,
    borderWidth: 1,
    borderColor: MindLogPalette.primarySoft,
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
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: MindLogPalette.surface,
    // borderWidth: 1,
    // borderColor: MindLogPalette.primaryMedium,
    color: MindLogPalette.text,
    // color: MindLogPalette.primary,
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  // 추정 수면시간
  durationCard: {
    marginTop: 6,
    height: 94,
    borderRadius: 14,
    padding: 14,
    backgroundColor: MindLogPalette.ringTrack,
    borderWidth: 1,
    borderColor: MindLogPalette.logoBody,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  durationCardPrompt: {
    backgroundColor: MindLogPalette.primaryPale,
    borderColor: MindLogPalette.primarySoft,
  },
  durationLabel: {
    color: MindLogPalette.text,
    fontSize: 14,
    fontWeight: '600',
  },
  durationText: {
    fontSize: 20,
    fontWeight: '700',
    color: MindLogPalette.primary,
  },
  durationPromptText: {
    color: MindLogPalette.mutedText,
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  // 진행 요약
  progressSummary: {
    marginTop: 6,
    alignItems: 'center',
  },
  progressSummaryHint: {
    marginTop: 8,
    color: MindLogPalette.mutedText,
    fontSize: 13,
    textAlign: 'center',
  },
  // 제출 버튼
  submitButton: {
    // marginTop: 8,
    borderRadius: 16,
    paddingVertical: 16,
    marginBottom: 25,
    backgroundColor: MindLogPalette.primary,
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
