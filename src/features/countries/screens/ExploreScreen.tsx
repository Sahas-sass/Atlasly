import { Text } from 'react-native';

import { Screen, StateView } from '@/components';
import type { ExploreScreenProps } from '@/navigation/types';
import { useTheme } from '@/theme';

/** Placeholder: searchable grid of all countries comes with the API part. */
export function ExploreScreen({ route }: ExploreScreenProps<'Explore'>) {
  const { colors, typography } = useTheme();
  const region = route.params?.region;

  return (
    <Screen withTabBar>
      <Text style={[typography.title, { color: colors.text }]}>Explore</Text>
      <StateView
        type="empty"
        icon="compass"
        title={region ? `Countries in ${region}` : 'All countries'}
        message="The country list arrives in the next part."
      />
    </Screen>
  );
}
