import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { ScrollView, StyleSheet } from 'react-native';

export default function LogAnalysisScreen() {
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <ThemedView style={styles.card}>
        <ThemedText type="title" style={styles.title}>
          데이터 분석
        </ThemedText>
        <ThemedText style={styles.description}>
          기록 데이터를 기반으로 하는 시각화 화면이 준비 중입니다. 차트와 감정
          흐름을 곧 보여드릴게요.
        </ThemedText>
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: '#F8FBFD',
  },
  card: {
    flex: 1,
    borderRadius: 24,
    padding: 22,
    backgroundColor: '#ffffff',
    shadowColor: '#000000',
    shadowOpacity: 0.05,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 5,
  },
  title: {
    marginBottom: 12,
  },
  description: {
    color: '#55636F',
    lineHeight: 22,
  },
});
