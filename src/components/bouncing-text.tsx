import { SuitFonts } from '@/constants/theme';
import { useEffect, useMemo } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';

type BouncingTextProps = {
  text: string;
  bounceHeight?: number;
  duration?: number;
  stagger?: number;
  rest?: number;
  style?: ViewStyle;
  textStyle?: TextStyle;
};

export default function BouncingText({
  text,
  bounceHeight = 20, // 튀어오르는 높이(px)
  duration = 700, // 글자 하나가 올라갔다 내려오는 총 시간(ms)
  stagger = 300, // 글자 사이 시작 시간 간격(ms)
  rest = 350, // 한 사이클이 끝난 뒤 쉬는 시간(ms)
  style,
  textStyle,
}: BouncingTextProps) {
  const chars = useMemo(() => Array.from(text), [text]);
  const values = useMemo(() => chars.map(() => new Animated.Value(0)), [chars]); // 0 = 바닥, 1 = 최고점
  const animatedTextStyle = { ...textStyle };
  delete animatedTextStyle.fontWeight;
  const fontFamily =
    textStyle?.fontWeight === '400' ? SuitFonts.regular : SuitFonts.semiBold;

  useEffect(() => {
    const upTime = duration * 0.4;
    const downTime = duration * 0.6;

    const animations = values.map(v =>
      Animated.sequence([
        // 위로 튀어오름
        Animated.timing(v, {
          toValue: 1,
          duration: upTime,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        // 공이 바닥에 떨어져 통통 튀며 안착
        Animated.timing(v, {
          toValue: 0,
          duration: downTime,
          easing: Easing.bounce,
          useNativeDriver: true,
        }),
      ]),
    );

    const loop = Animated.loop(
      Animated.sequence([
        Animated.stagger(stagger, animations), // 글자별 순차 실행
        Animated.delay(rest),
      ]),
    );

    loop.start();

    return () => {
      loop.stop();
      values.forEach(v => v.setValue(0));
    };
  }, [values, duration, stagger, rest]);

  return (
    <View
      style={[
        styles.container,
        // {
          // paddingTop: bounceHeight,
          // transform: [{ translateY: -1 * bounceHeight }],
        // },
        style,
      ]}
      accessibilityRole="progressbar"
      accessibilityLabel={text}
    >
      {chars.map((char, i) => {
        const translateY = values[i].interpolate({
          inputRange: [0, 1],
          outputRange: [0, -bounceHeight],
        });

        // 올라갈 때 살짝 세로로 늘어나고, 바닥에서는 눌리는 '공' 느낌
        const scaleY = values[i].interpolate({
          inputRange: [0, 0.5, 1],
          outputRange: [0.9, 1, 1.05],
        });

        return (
          <Animated.Text
            key={`${char}-${i}`}
            style={[
              animatedTextStyle,
              { fontFamily },
              { transform: [{ translateY }, { scaleY }] },
            ]}
          >
            {char === ' ' ? '\u00A0' : char}
          </Animated.Text>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
});
