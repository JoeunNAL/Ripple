/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

export const MindLogPalette = {
  primary: '#6b6bce',
  secondary: '#8D9DF8',
  logoBody: '#B2B3EA',
  primaryPale: '#F7F6FF',
  primarySoft: '#DCDCF6',
  primaryMedium: '#BDBDF0',
  primaryStrong: '#9494E8',
  orange: '#ffbe55',
  coral: '#FF9586',
  mint: '#79CDB8',
  blue: '#8fb6f5',
  pageBackground: '#f4f7fa',
  surface: '#FFFFFF',
  border: '#DFE4EC',
  text: '#283246',
  mutedText: '#6B768B',
  ringTrack: '#ECEBFB',
} as const;

export const SuitFonts = {
  regular: 'SUIT-Regular',
  medium: 'SUIT-Medium',
  semiBold: 'SUIT-SemiBold',
  bold: 'SUIT-Bold',
  extraBold: 'SUIT-ExtraBold',
} as const;

const tintColorLight = MindLogPalette.primary;
const tintColorDark = '#fff';

export default {
  light: {
    text: '#11181C',
    background: '#fff',
    tint: tintColorLight,
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: '#ECEDEE',
    background: '#151718',
    tint: tintColorDark,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: tintColorDark,
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: SuitFonts.regular,
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: SuitFonts.regular,
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: `${SuitFonts.regular}, system-ui, sans-serif`,
    serif: "Georgia, 'Times New Roman', serif",
    rounded:
      "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
