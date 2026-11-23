import { ThemedText } from '@/components/themed-text';
import { MindLogPalette } from '@/constants/theme';
import { MaterialIcons } from '@expo/vector-icons';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type PageHeaderProps = {
  title: string;
  subtitle?: string;
  showBackButton?: boolean;
  backLabel?: string;
  linkLabel?: string;
  onBack?: () => void;
  onLinkPress?: () => void;
};

export default function PageHeader({
  title,
  showBackButton = true,
  backLabel = '뒤로',
  linkLabel,
  onBack,
  onLinkPress,
}: PageHeaderProps) {
  const insets = useSafeAreaInsets();
  const minimumTopInset =
    Platform.OS === 'ios' ? 44 : Platform.OS === 'android' ? 24 : 0;

  return (
    <View
      style={[
        styles.container,
        { paddingTop: Math.max(insets.top, minimumTopInset) + 8 },
      ]}
    >
      <View style={styles.actions}>
        {/* 왼쪽 뒤로가기 버튼 */}
        {showBackButton ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={backLabel}
            style={styles.backButton}
            onPress={onBack}
          >
            <MaterialIcons
              name={'arrow-back'}
              size={28}
              color={MindLogPalette.primary}
            />
          </Pressable>
        ) : null}

        <View pointerEvents="none" style={styles.centerTitleWrap}>
          <ThemedText numberOfLines={1} style={styles.centerTitle}>
            {title}
          </ThemedText>
        </View>

        {/* 오른쪽 바로가기 버튼 */}
        {linkLabel ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={linkLabel}
            style={styles.linkButton}
            onPress={onLinkPress}
          >
            <MaterialIcons
              name={linkLabel === '기록하기' ? 'edit' : 'analytics'}
              size={20}
              color={MindLogPalette.primary}
            />
          </Pressable>
        ) : null}
      </View>

      {/* 하단 경계선 */}
      <View style={styles.separator} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 18,
    backgroundColor: MindLogPalette.pageBackground,
  },
  actions: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    position: 'relative',
  },
  separator: {
    width: '100%',
    height: 1,
    alignSelf: 'center',
    marginTop: 12,
    backgroundColor: MindLogPalette.border,
    borderRadius: 20,
    shadowColor: '#464646',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.14,
    shadowRadius: 3,
    elevation: 2,
  },
  centerTitleWrap: {
    flex: 1,
    marginLeft: 12,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  centerTitle: {
    color: MindLogPalette.text,
    fontSize: 23,
    lineHeight: 24,
    fontWeight: '700',
    textAlign: 'left',
  },
  backButton: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 32,
    height: 40,
  },
  linkButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    // backgroundColor: '#F0F6F9',
    // borderWidth: 1,
    minHeight: 32,
  },
  titleWrap: {
    gap: 2,
    borderLeftWidth: 3,
    borderLeftColor: MindLogPalette.primary,
    paddingLeft: 10,
  },
  title: {
    color: MindLogPalette.text,
    fontSize: 25,
    lineHeight: 32,
    fontWeight: '800',
  },
  subtitle: {
    color: MindLogPalette.mutedText,
    fontSize: 12,
    lineHeight: 18,
  },
});
