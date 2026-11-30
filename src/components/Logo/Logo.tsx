import { Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { palette, useTheme } from '@/theme';

/** Atlasly mark: an "A" whose legs part around a plane taking off. */
const A_PATH =
  'M512 196 L800 804 Q648 804 586 712 Q548 652 540 596 L484 596 Q476 652 438 712 Q376 804 224 804 Z';
const PLANE_PATH =
  'M512 330 C526 330 532 352 532 374 L532 462 L648 518 L648 544 L532 516 L530 572 L562 594 L562 612 L512 600 L462 612 L462 594 L494 572 L492 516 L376 544 L376 518 L492 462 L492 374 C492 352 498 330 512 330 Z';

type Props = {
  size?: number;
  /** "dark" = navy mark for light backgrounds, "light" = cream mark for photos / navy backgrounds. */
  tone?: 'dark' | 'light';
  /** Show the "Atlasly" wordmark next to the icon. */
  withWordmark?: boolean;
};

export function Logo({ size = 48, tone, withWordmark = false }: Props) {
  const { typography, spacing, dark } = useTheme();
  // Default: navy mark on light theme, white mark on dark theme, so it is always visible.
  const resolvedTone = tone ?? (dark ? 'light' : 'dark');
  const markColor = resolvedTone === 'dark' ? palette.navy800 : palette.white;

  return (
    <View
      style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}
      accessibilityRole="image"
      accessibilityLabel="Atlasly logo"
    >
      {/* viewBox crops the 1024 canvas tightly around the mark */}
      <Svg width={size} height={size} viewBox="200 180 624 640">
        <Path d={A_PATH} fill={markColor} />
        <Path d={PLANE_PATH} fill={palette.gold500} />
      </Svg>
      {withWordmark && (
        <Text style={[typography.title, { color: markColor, fontSize: size * 0.6 }]}>Atlasly</Text>
      )}
    </View>
  );
}
