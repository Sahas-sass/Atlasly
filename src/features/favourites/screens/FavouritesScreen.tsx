import { useCallback } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { StateView } from '@/components';
import { CountryCard } from '@/features/countries/components/CountryCard';
import type { CountrySummary } from '@/features/countries/types';
import type { FavouritesScreenProps } from '@/navigation/types';
import { useAppSelector } from '@/store/hooks';
import { useTheme } from '@/theme';

import { selectFavourites } from '../favouritesSlice';

/** Saved countries wishlist, backed by Redux + AsyncStorage (works offline). */
export function FavouritesScreen({ navigation }: FavouritesScreenProps<'Favourites'>) {
  const { colors, spacing, typography } = useTheme();
  const favourites = useAppSelector(selectFavourites);

  const openCountry = useCallback(
    (code: string) => navigation.navigate('Details', { code }),
    [navigation],
  );

  return (
    <SafeAreaView edges={['top']} style={[styles.flex, { backgroundColor: colors.background }]}>
      <View
        style={{
          paddingHorizontal: spacing.xl,
          paddingTop: spacing.lg,
          paddingBottom: spacing.md,
          gap: spacing.xs,
        }}
      >
        <Text style={[typography.title, { color: colors.text }]} accessibilityRole="header">
          Saved places
        </Text>
        <Text style={[typography.caption, { color: colors.textMuted }]}>
          {favourites.length === 0
            ? 'Your travel wishlist'
            : `${favourites.length} ${favourites.length === 1 ? 'country' : 'countries'} saved`}
        </Text>
      </View>

      {favourites.length === 0 ? (
        <View style={[styles.flex, { paddingHorizontal: spacing.xl, paddingBottom: 100 }]}>
          <StateView
            type="empty"
            icon="heart"
            title="No favourites yet"
            message="Tap the heart on any country to save it to your wishlist."
            actionLabel="Explore countries"
            onAction={() => navigation.navigate('ExploreTab', { screen: 'Explore' })}
          />
        </View>
      ) : (
        <FlatList<CountrySummary>
          data={favourites}
          keyExtractor={(item) => item.code}
          renderItem={({ item }) => <CountryCard country={item} onPress={openCountry} />}
          ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
          contentContainerStyle={{
            paddingHorizontal: spacing.xl,
            paddingTop: spacing.xs,
            paddingBottom: 120,
          }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ flex: { flex: 1 } });
