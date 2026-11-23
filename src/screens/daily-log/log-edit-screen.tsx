import { MindLogPalette } from '@/constants/theme';
import { ThemedView } from '@/components/themed-view';
import { DailyEntryForm } from '@/domains/daily-log/components/daily-entry-form';
import { View } from 'react-native';

export default function LogEditScreen() {
  return (
    <ThemedView
      lightColor={MindLogPalette.pageBackground}
      darkColor={MindLogPalette.pageBackground}
      style={{ flex: 1 }}
    >
      <View style={{ flex: 1 }}>
        <DailyEntryForm mode="edit" />
      </View>
    </ThemedView>
  );
}
