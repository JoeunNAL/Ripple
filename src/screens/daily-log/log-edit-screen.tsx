import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { ThemedView } from '@/components/themed-view';
import { DailyEntryForm } from '@/screens/daily-log/components/daily-entry-form';

export default function LogEditScreen() {
  const { id } = useLocalSearchParams();

  console.log('---', id);

  return (
    <ThemedView style={{ flex: 1 }}>
      <View style={{ flex: 1 }}>
        <DailyEntryForm mode="edit" />
      </View>
    </ThemedView>
  );
}
