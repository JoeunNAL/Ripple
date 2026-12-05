import { MindLogPalette } from '@/constants/theme';
import Svg, { Path, SvgProps } from 'react-native-svg';

export type RippleLogoProps = Omit<SvgProps, 'width' | 'height' | 'viewBox'> & {
  topColor?: string;
  bodyColor?: string;
  size?: number; // 가로
};

const VIEW_BOX = '6 5 381 276';
const RATIO = 276 / 381; // 세로 / 가로

const BODY_PATH =
  'M9.05 144.95L136.56 17.44A19 19 0 0 1 169.00 30.87L169.00 97.70A14 14 0 0 0 192.90 107.60L287.06 13.44A19 19 0 0 1 319.50 26.87L319.50 100.20A14 14 0 0 0 343.40 110.10L353.56 99.94A19 19 0 0 1 386.00 113.37L386.00 215.07A30 30 0 0 1 377.21 236.29L342.29 271.21A30 30 0 0 1 321.07 280.00L317.00 280.00A15 15 0 0 1 302.00 265.00L302.00 183.81A8 8 0 0 0 288.34 178.16L195.29 271.21A30 30 0 0 1 174.07 280.00L170.00 280.00A15 15 0 0 1 155.00 265.00L155.00 182.81A8 8 0 0 0 141.34 177.16L47.29 271.21A30 30 0 0 1 26.07 280.00L22.00 280.00A15 15 0 0 1 7.00 265.00L7.00 149.90A7 7 0 0 1 9.05 144.95Z';

const TOP_PATH =
  'M9.05 144.95L136.56 17.44A19 19 0 0 1 169.00 30.87L169.00 97.70A14 14 0 0 0 192.90 107.60L287.06 13.44A19 19 0 0 1 319.50 26.87L319.50 100.20A14 14 0 0 0 343.40 110.10L353.56 99.94A19 19 0 0 1 386.00 113.37L386.00 118.42A5 5 0 0 1 384.52 121.97L336.10 170.10A20 20 0 0 1 302.00 155.92L302.00 77.36A8 8 0 0 0 288.33 71.71L189.67 170.72A20 20 0 0 1 155.50 156.60L155.50 76.64A10 10 0 0 0 138.43 69.57L39.44 168.56A19 19 0 0 1 7.00 155.13L7.00 149.90A7 7 0 0 1 9.05 144.95Z';

export default function RippleLogo({
  topColor = MindLogPalette.orange,
  bodyColor = MindLogPalette.primary,
  size = 120,
  accessibilityLabel = 'mindlog 로고',
  ...rest
}: RippleLogoProps) {
  return (
    <Svg
      width={size}
      height={size * RATIO}
      viewBox={VIEW_BOX}
      accessibilityLabel={accessibilityLabel}
      {...rest}
    >
      <Path d={BODY_PATH} fill={bodyColor} />
      {/* 윗면: 같은 색 1px 외곽선으로 두 영역 사이 가장자리 틈을 덮어요 */}
      <Path
        d={TOP_PATH}
        fill={topColor}
        stroke={topColor}
        strokeWidth={1}
        strokeLinejoin={'round'}
      />
    </Svg>
  );
}
