import { Feather } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Avatar, Button, Screen } from '@/components';
import { logout, selectCurrentUser } from '@/features/auth/authSlice';
import { selectFavouritesCount, selectVisitedCount } from '@/features/favourites/favouritesSlice';
import { selectThemeMode, setThemeMode } from '@/features/settings/settingsSlice';
import type { ThemeMode } from '@/features/settings/storage/themeStorage';
import type { ProfileScreenProps } from '@/navigation/types';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { TOUCH_TARGET, useTheme } from '@/theme';

const THEME_OPTIONS: { mode: ThemeMode; label: string; icon: keyof typeof Feather.glyphMap }[] = [
  { mode: 'system', label: 'System', icon: 'smartphone' },
  { mode: 'light', label: 'Light', icon: 'sun' },
  { mode: 'dark', label: 'Dark', icon: 'moon' },
];

/** Signed-in user profile, persisted appearance mode, saved count shortcut, and logout. */
export function ProfileScreen({ navigation }: ProfileScreenProps) {
  const { colors, radius, shadows, spacing, typography } = useTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const themeMode = useAppSelector(selectThemeMode);
  const savedCount = useAppSelector(selectFavouritesCount);
  const visitedCount = useAppSelector(selectVisitedCount);
  const fullName = user ? `${user.firstName} ${user.lastName}` : 'Traveller';

  const rows: { icon: keyof typeof Feather.glyphMap; label: string; value: string }[] = [
    { icon: 'at-sign', label: 'Username', value: user?.username ?? '-' },
    { icon: 'mail', label: 'Email', value: user?.email ?? '-' },
  ];

  return (
    <Screen scroll withTabBar>
      <Text style={[typography.title, { color: colors.text }]} accessibilityRole="header">
        Profile
      </Text>

      <View style={{ alignItems: 'center', gap: spacing.sm, marginVertical: spacing.xl }}>
        <Avatar name={fullName} uri={user?.image} size={96} />
        <Text style={[typography.title, { color: colors.text, fontSize: 24 }]}>{fullName}</Text>
        {user?.email ? (
          <Text style={[typography.caption, { color: colors.textMuted }]}>{user.email}</Text>
        ) : null}
      </View>

      <View style={{ gap: spacing.lg }}>
        <View
          style={[
            shadows.card,
            { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg },
          ]}
        >
          {rows.map((row, index) => (
            <View
              key={row.label}
              accessible
              accessibilityLabel={`${row.label}: ${row.value}`}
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

          <Pressable
            onPress={() => navigation.navigate('FavouritesTab', { screen: 'Favourites' })}
            accessibilityRole="button"
            accessibilityLabel={`Saved places: ${savedCount}`}
            style={({ pressed }) => [
              styles.row,
              {
                gap: spacing.md,
                minHeight: TOUCH_TARGET,
                paddingVertical: spacing.md,
                borderTopWidth: StyleSheet.hairlineWidth,
                borderColor: colors.border,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <Feather name="heart" size={18} color={colors.accent} />
            <View style={{ flex: 1 }}>
              <Text style={[typography.caption, { color: colors.textMuted }]}>Saved places</Text>
              <Text style={[typography.body, { color: colors.text }]}>
                {savedCount} {savedCount === 1 ? 'country' : 'countries'} · {visitedCount} visited
              </Text>
            </View>
            <Feather name="chevron-right" size={18} color={colors.textMuted} />
          </Pressable>
        </View>

        <View
          style={[
            shadows.card,
            {
              backgroundColor: colors.surface,
              borderRadius: radius.lg,
              padding: spacing.lg,
              gap: spacing.md,
            },
          ]}
        >
          <View style={[styles.row, { gap: spacing.sm }]}>
            <Feather name="sliders" size={16} color={colors.accent} />
            <Text style={[typography.subheading, { color: colors.text }]}>Appearance</Text>
          </View>

          <View style={[styles.row, { gap: spacing.sm }]}>
            {THEME_OPTIONS.map((opt) => {
              const active = themeMode === opt.mode;
              return (
                <Pressable
                  key={opt.mode}
                  onPress={() => dispatch(setThemeMode(opt.mode))}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={`${opt.label} theme`}
                  testID={`theme-${opt.mode}`}
                  style={({ pressed }) => [
                    styles.themeOption,
                    {
                      borderRadius: radius.md,
                      borderWidth: 1,
                      borderColor: active ? colors.primary : colors.border,
                      backgroundColor: active ? colors.primary : colors.background,
                      opacity: pressed ? 0.75 : 1,
                    },
                  ]}
                >
                  <Feather
                    name={opt.icon}
                    size={16}
                    color={active ? colors.onPrimary : colors.textMuted}
                  />
                  <Text
                    style={[typography.caption, { color: active ? colors.onPrimary : colors.text }]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>

      <Button
        label="Log out"
        variant="primary"
        onPress={() => dispatch(logout())}
        style={{ marginTop: spacing.xl }}
        testID="logout"
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  themeOption: {
    flex: 1,
    minHeight: TOUCH_TARGET,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
});
