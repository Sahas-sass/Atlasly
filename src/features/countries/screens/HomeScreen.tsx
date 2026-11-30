import { Text, View } from 'react-native';

import { Button, IconButton, Logo, Screen } from '@/components';
import type { HomeScreenProps } from '@/navigation/types';
import { useTheme } from '@/theme';

/** Placeholder: greeting, search, region chips and country cards come with the API part. */
export function HomeScreen({ navigation }: HomeScreenProps<'Home'>) {
  const { colors, spacing, typography } = useTheme();

  return (
    <Screen scroll withTabBar>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Logo size={36} withWordmark />
        <IconButton icon="bell" accessibilityLabel="Notifications" />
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
