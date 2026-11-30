import { Text } from 'react-native';

import { Screen, StateView } from '@/components';
import type { FavouritesScreenProps } from '@/navigation/types';
import { useTheme } from '@/theme';

/** Placeholder: persisted favourites list comes with the favourites part. */
export function FavouritesScreen({ navigation }: FavouritesScreenProps<'Favourites'>) {
  const { colors, typography } = useTheme();

  return (
    <Screen withTabBar>
      <Text style={[typography.title, { color: colors.text }]}>Saved places</Text>
      <StateView
        type="empty"
        icon="heart"
        title="No favourites yet"
        message="Tap the heart on any country to save it to your wishlist."
        actionLabel="Find a country"
        onAction={() => navigation.navigate('HomeTab', { screen: 'Home' })}
      />
    </Screen>
  );
}
