import { Feather } from '@expo/vector-icons';
import { useState, type ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { fonts, TOUCH_TARGET, useTheme } from '@/theme';

type Props = TextInputProps & {
  /** React 19: ref is a normal prop (used by react-hook-form to focus fields). */
  ref?: ComponentProps<typeof TextInput>['ref'];
  label: string;
  icon?: keyof typeof Feather.glyphMap;
  /** Validation message shown under the field (also turns the border red). */
  error?: string;
  /** Adds an eye toggle for password fields. */
  secureToggle?: boolean;
};

export function TextField({
  label,
  icon,
  error,
  secureToggle = false,
  style,
  ref,
  ...inputProps
}: Props) {
  const { colors, radius, spacing, typography } = useTheme();
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(secureToggle);

  const borderColor = error ? colors.danger : focused ? colors.accent : colors.border;

  return (
    <View style={{ gap: spacing.xs }}>
      <Text style={[typography.subheading, { color: colors.text }]}>{label}</Text>
      <View
        style={[
          styles.box,
          {
            borderColor,
            borderRadius: radius.md,
            backgroundColor: colors.surface,
            paddingHorizontal: spacing.lg,
            gap: spacing.sm,
          },
        ]}
      >
        {icon && <Feather name={icon} size={18} color={colors.textMuted} />}
        <TextInput
          ref={ref}
          placeholderTextColor={colors.textMuted}
          secureTextEntry={hidden}
          accessibilityLabel={label}
          onFocus={(e) => {
            setFocused(true);
            inputProps.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            inputProps.onBlur?.(e);
          }}
          style={[styles.input, { color: colors.text, fontFamily: fonts.regular }, style]}
          {...inputProps}
        />
        {secureToggle && (
          <Pressable
            onPress={() => setHidden((h) => !h)}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            hitSlop={12}
            style={styles.toggleButton}
          >
            <Feather name={hidden ? 'eye' : 'eye-off'} size={18} color={colors.textMuted} />
          </Pressable>
        )}
      </View>
      {error ? (
        <Text style={[typography.caption, { color: colors.danger }]} accessibilityRole="alert">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: TOUCH_TARGET + 4,
    borderWidth: 1.5,
  },
  input: { flex: 1, fontSize: 15, paddingVertical: 12 },
  toggleButton: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -12,
  },
});
