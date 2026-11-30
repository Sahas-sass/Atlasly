import { Feather } from '@expo/vector-icons';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { TOUCH_TARGET, useTheme } from '@/theme';

type Props = {
  icon: keyof typeof Feather.glyphMap;
  onPress?: () => void;
  accessibilityLabel: string;
  /** Icon colour; defaults to the theme text colour. */
  color?: string;
  /** "solid" = white circle (for use over photos), "ghost" = no background. */
  variant?: 'solid' | 'ghost';
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

/** Round 48dp icon button, e.g. back / favourite / notifications. */
export function IconButton({
  icon,
  onPress,
  accessibilityLabel,
  color,
  variant = 'solid',
  style,
  testID,
}: Props) {
  const { colors, shadows } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={4}
      testID={testID}
      style={({ pressed }) => [
        styles.base,
        variant === 'solid' && [{ backgroundColor: colors.surface }, shadows.card],
        { opacity: pressed ? 0.7 : 1 },
        style,
      ]}
    >
      <Feather name={icon} size={20} color={color ?? colors.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    borderRadius: TOUCH_TARGET / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
