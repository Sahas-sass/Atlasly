import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { gradients, palette, TOUCH_TARGET, useTheme } from '@/theme';

type Variant = 'gold' | 'primary' | 'outline';

type Props = {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  /** Shows a round arrow badge at the end, like the "Let's Explore →" button. */
  withArrow?: boolean;
  loading?: boolean;
  /** Outline button placed on a dark photo: white text and a translucent border. */
  onDark?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function Button({
  label,
  onPress,
  variant = 'gold',
  withArrow = false,
  loading = false,
  onDark = false,
  disabled = false,
  style,
  testID,
}: Props) {
  const { colors, radius, spacing, typography } = useTheme();
  const isDisabled = disabled || loading;

  const textColor =
    variant === 'gold'
      ? colors.onAccent
      : variant === 'primary'
        ? colors.onPrimary
        : onDark
          ? palette.white
          : colors.text;

  const content = (
    <View style={[styles.row, { paddingHorizontal: spacing.xl, gap: spacing.sm }]}>
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <Text style={[typography.button, { color: textColor, flex: withArrow ? 1 : 0 }]}>
          {label}
        </Text>
      )}
      {withArrow && !loading && (
        <View
          style={[
            styles.arrow,
            { backgroundColor: variant === 'gold' ? colors.primary : colors.accent },
          ]}
        >
          <Feather name="arrow-right" size={18} color={colors.onPrimary} />
        </View>
      )}
    </View>
  );

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      testID={testID}
      style={({ pressed }) => [
        styles.base,
        { borderRadius: radius.pill, opacity: isDisabled ? 0.6 : pressed ? 0.85 : 1 },
        variant === 'primary' && { backgroundColor: colors.primary },
        variant === 'outline' && {
          borderWidth: 1.5,
          borderColor: onDark ? 'rgba(255,255,255,0.45)' : colors.border,
        },
        style,
      ]}
    >
      {variant === 'gold' ? (
        <LinearGradient
          colors={gradients.gold}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[StyleSheet.absoluteFill, { borderRadius: radius.pill }]}
        />
      ) : null}
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { minHeight: TOUCH_TARGET + 8, justifyContent: 'center', overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  arrow: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -12,
  },
});
