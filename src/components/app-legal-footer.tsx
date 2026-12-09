import { Alert, Linking, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { PRIVACY_POLICY_URL, SUPPORT_URL } from '@/constants/legal';
import { MindLogPalette } from '@/constants/theme';

async function openExternalLink(url: string) {
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert('링크를 열 수 없습니다.', '잠시 후 다시 시도해 주세요.');
  }
}

export function AppLegalFooter() {
  return (
    <View style={styles.container}>
      <ThemedText style={styles.copyright}>
        © 2026 Eunjin Jo. All rights reserved.
      </ThemedText>
      <View style={styles.links}>
        <Pressable
          accessibilityRole="link"
          hitSlop={8}
          onPress={() => openExternalLink(PRIVACY_POLICY_URL)}
        >
          <ThemedText style={styles.linkText}>개인정보처리방침</ThemedText>
        </Pressable>
        <ThemedText style={styles.separator}>·</ThemedText>
        <Pressable
          accessibilityRole="link"
          hitSlop={8}
          onPress={() => openExternalLink(SUPPORT_URL)}
        >
          <ThemedText style={styles.linkText}>지원센터</ThemedText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
  },
  links: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  linkText: {
    color: MindLogPalette.mutedText,
    fontSize: 12,
    lineHeight: 18,
    textDecorationLine: 'underline',
  },
  separator: {
    color: MindLogPalette.mutedText,
    fontSize: 12,
    lineHeight: 18,
  },
  copyright: {
    color: MindLogPalette.mutedText,
    fontSize: 12,
    lineHeight: 14,
    textAlign: 'center',
  },
});
