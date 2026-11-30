import { Feather } from '@expo/vector-icons';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/theme';

import { Button } from '../Button/Button';

type Props =
  | { type: 'loading'; message?: string }
  | { type: 'error'; message?: string; onRetry?: () => void }
  | {
      type: 'empty';
      title: string;
      message?: string;
      icon?: keyof typeof Feather.glyphMap;
      actionLabel?: string;
      onAction?: () => void;
    };

/** One component for every loading / error (with retry) / empty state in the app. */
export function StateView(props: Props) {
  const { colors, spacing, typography } = useTheme();

  if (props.type === 'loading') {
    return (
      <View style={[styles.center, { gap: spacing.md }]} accessibilityLabel="Loading">
        <ActivityIndicator size="large" color={colors.accent} />
        {props.message && (
          <Text style={[typography.body, { color: colors.textMuted }]}>{props.message}</Text>
        )}
      </View>
    );
  }

  const isError = props.type === 'error';
  const icon = isError ? 'alert-triangle' : (props.icon ?? 'inbox');
  const title = isError ? 'Something went wrong' : props.title;
  const message = isError
    ? (props.message ?? 'Please check your connection and try again.')
    : props.message;
  const actionLabel = isError ? 'Try again' : props.actionLabel;
  const onAction = isError ? props.onRetry : props.onAction;

  return (
    <View style={[styles.center, { gap: spacing.md, padding: spacing.xl }]}>
      <View style={[styles.iconCircle, { backgroundColor: colors.surfaceMuted }]}>
        <Feather name={icon} size={28} color={isError ? colors.danger : colors.accent} />
      </View>
      <Text style={[typography.heading, { color: colors.text, textAlign: 'center' }]}>{title}</Text>
      {message && (
        <Text style={[typography.body, { color: colors.textMuted, textAlign: 'center' }]}>
          {message}
        </Text>
      )}
      {actionLabel && onAction && (
        <Button
          label={actionLabel}
          onPress={onAction}
          variant={isError ? 'primary' : 'gold'}
          style={{ alignSelf: 'stretch', marginTop: spacing.sm }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
