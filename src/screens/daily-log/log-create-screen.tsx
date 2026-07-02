import { View } from 'react-native';

import { ThemedView } from '@/components/themed-view';
import { DailyEntryForm } from '@/screens/daily-log/components/daily-entry-form';

export default function LogCreateScreen() {
  return (
    <ThemedView style={{ flex: 1 }}>
      <View style={{ flex: 1 }}>
        <DailyEntryForm mode={'new'} />
      </View>
    </ThemedView>
  );
}
