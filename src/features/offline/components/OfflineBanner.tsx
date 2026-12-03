import { Feather } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppSelector } from '@/store/hooks';
import { palette, useTheme } from '@/theme';

import { selectLastSyncedAt } from '../networkSlice';
import { useNetworkStatus } from '../useNetworkStatus';
import { formatLastSynced } from '../utils/time';

/** High-contrast banner shown at the top of the app while the device is offline. */
export function OfflineBanner() {
  const { isOffline } = useNetworkStatus();
  const lastSyncedAt = useAppSelector(selectLastSyncedAt);
  const { colors, spacing, typography } = useTheme();
  const insets = useSafeAreaInsets();

  if (!isOffline) return null;

  const label =
    lastSyncedAt !== null
      ? `Offline mode · synced ${formatLastSynced(lastSyncedAt)}`
      : 'Offline mode — showing saved data';

  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      testID="offline-banner"
      style={[
        styles.banner,
        {
          backgroundColor: colors.offline,
          paddingTop: insets.top + spacing.xs,
          paddingBottom: spacing.sm,
          paddingHorizontal: spacing.lg,
          gap: spacing.sm,
        },
      ]}
    >
      <Feather name="wifi-off" size={14} color={palette.white} />
      <Text style={[typography.caption, { color: palette.white }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
