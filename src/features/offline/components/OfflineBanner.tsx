import { Feather } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { palette, useTheme } from '@/theme';

import { useNetworkStatus } from '../useNetworkStatus';

/** High-contrast banner shown at the top of the app while the device is offline. */
export function OfflineBanner() {
  const { isOffline } = useNetworkStatus();
  const { colors, spacing, typography } = useTheme();
  const insets = useSafeAreaInsets();

  if (!isOffline) return null;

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
        Offline mode — showing saved data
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
