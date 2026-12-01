import { Feather } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { Avatar, Button, Screen } from '@/components';
import { logout, selectCurrentUser } from '@/features/auth/authSlice';
import type { ProfileScreenProps } from '@/navigation/types';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useTheme } from '@/theme';

/** Shows the signed-in user. Settings (dark mode) are added in a later part. */
export function ProfileScreen(_props: ProfileScreenProps) {
  const { colors, radius, shadows, spacing, typography } = useTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const fullName = user ? `${user.firstName} ${user.lastName}` : 'Traveller';

  const rows: { icon: keyof typeof Feather.glyphMap; label: string; value: string }[] = [
    { icon: 'at-sign', label: 'Username', value: user?.username ?? '-' },
    { icon: 'mail', label: 'Email', value: user?.email ?? '-' },
  ];

  return (
    <Screen scroll withTabBar>
      <Text style={[typography.title, { color: colors.text }]}>Profile</Text>

      <View style={{ alignItems: 'center', gap: spacing.sm, marginVertical: spacing.xl }}>
        <Avatar name={fullName} uri={user?.image} size={96} />
        <Text style={[typography.title, { color: colors.text, fontSize: 24 }]}>{fullName}</Text>
      </View>

      <View
        style={[
          shadows.card,
          { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg },
        ]}
      >
        {rows.map((row, index) => (
          <View
            key={row.label}
            style={[
              styles.row,
              {
                gap: spacing.md,
                paddingVertical: spacing.md,
                borderTopWidth: index === 0 ? 0 : StyleSheet.hairlineWidth,
                borderColor: colors.border,
              },
            ]}
          >
            <Feather name={row.icon} size={18} color={colors.accent} />
            <View style={{ flex: 1 }}>
              <Text style={[typography.caption, { color: colors.textMuted }]}>{row.label}</Text>
              <Text style={[typography.body, { color: colors.text }]} numberOfLines={1}>
                {row.value}
              </Text>
            </View>
          </View>
        ))}
      </View>

      <Button
        label="Log out"
        variant="primary"
        onPress={() => dispatch(logout())}
        style={{ marginTop: spacing.xxl }}
        testID="logout"
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
});
