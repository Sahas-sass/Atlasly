import { Feather } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/theme';

type Props = { tone: 'error' | 'success' | 'info'; message: string };

/** Inline banner for server errors and success notes on the auth forms. */
export function FormMessage({ tone, message }: Props) {
  const { colors, radius, spacing, typography } = useTheme();
  const color =
    tone === 'error' ? colors.danger : tone === 'success' ? colors.success : colors.accent;
  const icon = tone === 'error' ? 'alert-circle' : tone === 'success' ? 'check-circle' : 'info';

  return (
    <View
      accessibilityRole={tone === 'error' ? 'alert' : 'text'}
      style={[
        styles.box,
        {
          borderColor: color,
          borderRadius: radius.md,
          padding: spacing.md,
          gap: spacing.sm,
          backgroundColor: colors.surface,
        },
      ]}
    >
      <Feather name={icon} size={18} color={color} />
      <Text style={[typography.body, styles.text, { color: colors.text }]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: 'row', alignItems: 'flex-start', borderWidth: 1 },
  text: { flex: 1 },
});
