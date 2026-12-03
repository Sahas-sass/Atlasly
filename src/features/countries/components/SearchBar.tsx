import { Feather } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { fonts, TOUCH_TARGET, useTheme } from '@/theme';

type Props = {
  value?: string;
  onChangeText?: (text: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  /** When set, the bar is a button (e.g. Home → Explore) instead of a text input. */
  onPress?: () => void;
  ref?: ComponentProps<typeof TextInput>['ref'];
};

/** Rounded search field with a clear (×) button. */
export function SearchBar({
  value = '',
  onChangeText,
  placeholder = 'Search countries or capitals',
  autoFocus,
  onPress,
  ref,
}: Props) {
  const { colors, radius, shadows, spacing, typography } = useTheme();
  const boxStyle = [
    styles.box,
    shadows.card,
    {
      backgroundColor: colors.surface,
      borderRadius: radius.pill,
      paddingHorizontal: spacing.lg,
      gap: spacing.sm,
    },
  ];

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="search"
        accessibilityLabel={placeholder}
        style={({ pressed }) => [boxStyle, { opacity: pressed ? 0.8 : 1 }]}
      >
        <Feather name="search" size={18} color={colors.textMuted} />
        <Text style={[typography.body, { color: colors.textMuted, flex: 1 }]}>{placeholder}</Text>
      </Pressable>
    );
  }

  return (
    <View style={boxStyle}>
      <Feather name="search" size={18} color={colors.textMuted} />
      <TextInput
        ref={ref}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        autoFocus={autoFocus}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        accessibilityLabel="Search countries"
        style={[styles.input, { color: colors.text, fontFamily: fonts.regular }]}
        testID="search-input"
      />
      {value.length > 0 && (
        <Pressable
          onPress={() => onChangeText?.('')}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          hitSlop={12}
          style={styles.clearButton}
        >
          <Feather name="x-circle" size={18} color={colors.textMuted} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: 'row', alignItems: 'center', minHeight: TOUCH_TARGET + 4 },
  input: { flex: 1, fontSize: 15, paddingVertical: 12 },
  clearButton: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -12,
  },
});
