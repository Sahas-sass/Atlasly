import { Text, View } from 'react-native';

import { IconButton, Screen } from '@/components';
import type { DetailsScreenProps } from '@/navigation/types';
import { useTheme } from '@/theme';

/**
 * Receives only the country code via typed route params.
 * Placeholder: the screen fetches its own country data in the API part.
 */
export function DetailsScreen({ navigation, route }: DetailsScreenProps) {
  const { colors, spacing, typography } = useTheme();
  const { code } = route.params;

  return (
    <Screen edges={['top', 'bottom']}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <IconButton icon="chevron-left" accessibilityLabel="Go back" onPress={navigation.goBack} />
        <IconButton icon="heart" accessibilityLabel="Add to favourites" />
      </View>
      <View style={{ marginTop: spacing.xxl, gap: spacing.sm }}>
        <Text style={[typography.caption, { color: colors.textMuted }]}>Country code</Text>
        <Text style={[typography.hero, { color: colors.text }]}>{code}</Text>
      </View>
    </Screen>
  );
}
