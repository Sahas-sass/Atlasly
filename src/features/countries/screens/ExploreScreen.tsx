import { useCallback, useDeferredValue, useMemo, useState } from 'react';
import { FlatList, Keyboard, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { StateView } from '@/components';
import type { ExploreScreenProps } from '@/navigation/types';
import { getErrorMessage } from '@/services/errors';
import { useTheme } from '@/theme';

import { isCountriesKeyMissing, useGetCountriesQuery } from '../api/countriesApi';
import { CountryCard } from '../components/CountryCard';
import { RegionChips } from '../components/RegionChips';
import { SearchBar } from '../components/SearchBar';
import type { CountrySummary } from '../types';
import { filterCountries } from '../utils/country';

/** Every country, searchable by name / capital / code and filterable by region. */
export function ExploreScreen({ navigation, route }: ExploreScreenProps<'Explore'>) {
  const { colors, spacing, typography } = useTheme();
  const [query, setQuery] = useState('');
  // The selected region lives in the route params, so Home's region chips can
  // open Explore already filtered and the chips here simply update the param.
  const region = route.params?.region ?? null;

  const { data, isLoading, isFetching, isError, error, refetch } = useGetCountriesQuery();

  // Filtering ~250 items is cheap, but deferring keeps typing smooth on slow phones.
  const deferredQuery = useDeferredValue(query);
  const results = useMemo(
    () => filterCountries(data ?? [], deferredQuery, region),
    [data, deferredQuery, region],
  );

  const openCountry = useCallback(
    (code: string) => {
      Keyboard.dismiss();
      navigation.navigate('Details', { code });
    },
    [navigation],
  );

  const selectRegion = (next: string | null) => navigation.setParams({ region: next ?? undefined });

  const clearFilters = () => {
    setQuery('');
    selectRegion(null);
  };

  let state: React.ReactElement | null = null;
  if (isLoading && !data) {
    state = <StateView type="loading" message="Loading countries…" />;
  } else if (isError && (!data || data.length === 0)) {
    state = (
      <StateView
        type="error"
        message={
          isCountriesKeyMissing
            ? 'The REST Countries API key is missing. Add it to .env.local and restart Expo.'
            : getErrorMessage(error, 'We could not load the countries.')
        }
        onRetry={() => void refetch()}
      />
    );
  } else if (results.length === 0) {
    state = (
      <StateView
        type="empty"
        icon="search"
        title="No matches"
        message={
          query
            ? `No country or capital matches "${query}"${region ? ` in ${region}` : ''}.`
            : 'No countries in this region.'
        }
        actionLabel="Clear filters"
        onAction={clearFilters}
      />
    );
  }

  return (
    <SafeAreaView edges={['top']} style={[styles.flex, { backgroundColor: colors.background }]}>
      <View
        style={{
          paddingHorizontal: spacing.xl,
          paddingTop: spacing.lg,
          gap: spacing.md,
          paddingBottom: spacing.md,
        }}
      >
        <Text style={[typography.title, { color: colors.text }]} accessibilityRole="header">
          Explore
        </Text>
        <SearchBar value={query} onChangeText={setQuery} />
        <RegionChips selected={region} onSelect={selectRegion} />
        {data && !isError && (
          <Text
            style={[typography.caption, { color: colors.textMuted }]}
            accessibilityLiveRegion="polite"
          >
            {results.length} {results.length === 1 ? 'country' : 'countries'}
            {region ? ` in ${region}` : ''}
          </Text>
        )}
      </View>

      {state ? (
        <View style={[styles.flex, { paddingBottom: 100 }]}>{state}</View>
      ) : (
        <FlatList<CountrySummary>
          data={results}
          keyExtractor={(item) => item.code}
          renderItem={({ item }) => <CountryCard country={item} onPress={openCountry} />}
          ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
          contentContainerStyle={{
            paddingHorizontal: spacing.xl,
            paddingTop: spacing.xs,
            paddingBottom: 120,
          }}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
          initialNumToRender={12}
          windowSize={7}
          removeClippedSubviews
          refreshControl={
            <RefreshControl
              refreshing={isFetching && !isLoading}
              onRefresh={() => void refetch()}
              tintColor={colors.accent}
              colors={[colors.accent]}
            />
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ flex: { flex: 1 } });
