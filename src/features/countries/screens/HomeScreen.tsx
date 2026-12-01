import { Text, View } from 'react-native';

import { Avatar, Button, Logo, Screen } from '@/components';
import { selectCurrentUser } from '@/features/auth/authSlice';
import type { HomeScreenProps } from '@/navigation/types';
import { useAppSelector } from '@/store/hooks';
import { useTheme } from '@/theme';

/** Placeholder: search, region chips and country cards come with the API part. */
export function HomeScreen({ navigation }: HomeScreenProps<'Home'>) {
  const { colors, spacing, typography } = useTheme();
  const user = useAppSelector(selectCurrentUser);
  const fullName = user ? `${user.firstName} ${user.lastName}` : 'Traveller';

  return (
    <Screen scroll withTabBar>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <Avatar name={fullName} uri={user?.image} size={48} />
        <View style={{ flex: 1 }}>
          <Text style={[typography.caption, { color: colors.textMuted }]}>Welcome back</Text>
          <Text style={[typography.heading, { color: colors.text }]} numberOfLines={1}>
            Hi, {user?.firstName ?? 'traveller'}
          </Text>
        </View>
        <Logo size={36} />
      </View>

      <Text style={[typography.title, { color: colors.text, marginTop: spacing.xl }]}>
        Where do you{'\n'}
        <Text style={{ color: colors.accent }}>want to go?</Text>
      </Text>

      <View style={{ gap: spacing.md, marginTop: spacing.xl }}>
        <Button
          label="Open Japan (Details demo)"
          variant="primary"
          withArrow
          onPress={() => navigation.navigate('Details', { code: 'JPN' })}
        />
        <Button
          label="Explore Europe"
          variant="outline"
          onPress={() =>
            navigation.navigate('ExploreTab', { screen: 'Explore', params: { region: 'Europe' } })
          }
        />
      </View>
    </Screen>
  );
}
