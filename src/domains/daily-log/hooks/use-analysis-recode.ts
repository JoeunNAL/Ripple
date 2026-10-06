import { dailyLogApi } from '@/domains/daily-log/api';
import { LINE_CHART_LEGENDS } from '@/domains/daily-log/constants/analysis';
import type { LogAnalysisResponse } from '@/domains/daily-log/constants/chart-sample';
import { DB_LOG_DATE_FORMAT } from '@/domains/daily-log/constants/form';
import dayjs from '@/libs/dayjs';
import { getWeeklyStartDate } from '@/utils/date';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

export interface UseAnalysisRecodeProps {
  endDate: string;
}

export function useAnalysisRecode({ endDate }: UseAnalysisRecodeProps) {
  const [selectedEndDate, setSelectedEndDate] = useState(endDate);
  const [analysis, setAnalysis] = useState<LogAnalysisResponse | null>(null);
  const [selectedLineChartKeys, setSelectedLineChartKeys] = useState<string[]>(
    LINE_CHART_LEGENDS.map(el => el.key),
  );

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const startDate = getWeeklyStartDate(selectedEndDate, DB_LOG_DATE_FORMAT);

      dailyLogApi
        .loadAnalysisRecode(startDate, selectedEndDate)
        .then(result => {
          if (isActive && result) setAnalysis(result);
        });

      return () => {
        isActive = false;
      };
    }, [selectedEndDate]),
  );

  const moveWeek = (direction: 'prev' | 'next') => {
    const amount = direction === 'prev' ? -7 : 7;
    const nextEndDate = dayjs(selectedEndDate)
      .add(amount, 'day')
      .format(DB_LOG_DATE_FORMAT);

    if (dayjs(nextEndDate).isAfter(dayjs(), 'day')) return;

    setSelectedEndDate(nextEndDate);
  };

  const toggleLineChartMetric = (key: string) => {
    const nextSelectedKeys = selectedLineChartKeys.includes(key)
      ? selectedLineChartKeys.filter(item => item !== key)
      : [...selectedLineChartKeys, key];

    setSelectedLineChartKeys(nextSelectedKeys);
  };

  const toggleAllLineChartMetrics = () => {
    setSelectedLineChartKeys(
      selectedLineChartKeys.length === LINE_CHART_LEGENDS.length
        ? []
        : LINE_CHART_LEGENDS.map(el => el.key),
    );
  };

  return {
    analysis,
    selectedEndDate,
    moveWeek,
    selectedLineChartKeys,
    toggleLineChartMetric,
    toggleAllLineChartMetrics,
  };
}
