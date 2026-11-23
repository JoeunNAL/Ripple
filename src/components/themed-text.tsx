import {
  StyleSheet,
  Text,
  type StyleProp,
  type TextProps,
  type TextStyle,
} from 'react-native';

import { MindLogPalette, SuitFonts } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';

export type ThemedTextProps = TextProps & {
  lightColor?: string;
  darkColor?: string;
  type?: 'default' | 'title' | 'defaultSemiBold' | 'subtitle' | 'link';
};

export function ThemedText({
  style,
  lightColor,
  darkColor,
  type = 'default',
  ...rest
}: ThemedTextProps) {
  const color = useThemeColor({ light: lightColor, dark: darkColor }, 'text');
  const textStyles: StyleProp<TextStyle> = [
    type === 'default' ? styles.default : undefined,
    type === 'title' ? styles.title : undefined,
    type === 'defaultSemiBold' ? styles.defaultSemiBold : undefined,
    type === 'subtitle' ? styles.subtitle : undefined,
    type === 'link' ? styles.link : undefined,
    style,
  ];
  const flattenedStyle = StyleSheet.flatten(textStyles);
  const {
    fontFamily,
    fontWeight,
    ...remainingTextStyle
  } = flattenedStyle ?? {};

  return (
    <Text
      style={[
        { color },
        remainingTextStyle,
        { fontFamily: fontFamily ?? getSuitFontFamily(fontWeight) },
      ]}
      {...rest}
    />
  );
}

function getSuitFontFamily(fontWeight: TextStyle['fontWeight']) {
  switch (fontWeight) {
    case '500':
      return SuitFonts.medium;
    case '600':
      return SuitFonts.semiBold;
    case '700':
    case 'bold':
      return SuitFonts.bold;
    case '800':
      return SuitFonts.extraBold;
    default:
      return SuitFonts.regular;
  }
}

const styles = StyleSheet.create({
  default: {
    fontSize: 16,
    lineHeight: 24,
  },
  defaultSemiBold: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    lineHeight: 32,
  },
  subtitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  link: {
    lineHeight: 30,
    fontSize: 16,
    color: MindLogPalette.primary,
  },
});
