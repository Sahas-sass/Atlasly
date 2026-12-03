import { useCallback, useMemo } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Avatar, Logo, StateView } from '@/components';
import { selectCurrentUser } from '@/features/auth/authSlice';
import type { HomeScreenProps } from '@/navigation/types';
import { getErrorMessage } from '@/services/errors';
import { useAppSelector } from '@/store/hooks';
import { useTheme } from '@/theme';

import { isCountriesKeyMissing, useGetCountriesQuery } from '../api/countriesApi';
import { LANDMARKS } from '../api/photosApi';
import { CountryCard } from '../components/CountryCard';
import { FeaturedCard } from '../components/FeaturedCard';
import { RegionChips } from '../components/RegionChips';
import { SearchBar } from '../components/SearchBar';
import type { CountrySummary } from '../types';

const POPULAR_COUNT = 10;

/** Greeting, search shortcut, region chips, featured photo carousel and a country list. */
export function HomeScreen({ navigation }: HomeScreenProps<'Home'>) {
  const { colors, spacing, typography } = useTheme();
  const user = useAppSelector(selectCurrentUser);
  const fullName = user ? `${user.firstName} ${user.lastName}` : 'Traveller';

  const { data, isLoading, isFetching, isError, error, refetch } = useGetCountriesQuery();

  const featured = useMemo(() => (data ?? []).filter((c) => c.code in LANDMARKS), [data]);
  const popular = useMemo(
    () => [...(data ?? [])].sort((a, b) => b.population - a.population).slice(0, POPULAR_COUNT),
    [data],
  );

  const openCountry = useCallback(
    (code: string) => navigation.navigate('Details', { code }),
    [navigation],
  );
  const openExplore = (region?: string) =>
    navigation.navigate('ExploreTab', { screen: 'Explore', params: region ? { region } : {} });

  const header = (
    <View style={{ gap: spacing.lg, marginBottom: spacing.lg }}>
      <View style={[styles.row, { gap: spacing.md }]}>
        <Avatar name={fullName} uri={user?.image} size={48} />
        <View style={{ flex: 1 }}>
          <Text style={[typography.caption, { color: colors.textMuted }]}>Welcome back</Text>
          <Text style={[typography.heading, { color: colors.text }]} numberOfLines={1}>
            Hi, {user?.firstName ?? 'traveller'}
          </Text>
        </View>
        <Logo size={36} />
      </View>

      <Text style={[typography.title, { color: colors.text }]} accessibilityRole="header">
        Where do you{'\n'}
        <Text style={{ color: colors.accent }}>want to go?</Text>
      </Text>

      <SearchBar onPress={() => openExplore()} />
      <RegionChips selected={null} onSelect={(region) => openExplore(region ?? undefined)} />

      {featured.length > 0 && (
        <View style={{ gap: spacing.md }}>
          <SectionTitle title="Featured destinations" />
          <FlatList
            horizontal
            data={featured}
            keyExtractor={(item) => item.code}
            renderItem={({ item }) => <FeaturedCard country={item} onPress={openCountry} />}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: spacing.md, paddingVertical: spacing.sm }}
            style={{ marginHorizontal: -spacing.xl }}
            ListHeaderComponent={<View style={{ width: spacing.xl - spacing.md }} />}
            ListFooterComponent={<View style={{ width: spacing.xl - spacing.md }} />}
          />
        </View>
      )}

      {data && data.length > 0 && (
        <SectionTitle title="Most populous" actionLabel="See all" onAction={() => openExplore()} />
      )}
    </View>
  );

  let body: React.ReactElement | null = null;
  if (isLoading && !data) {
    body = <StateView type="loading" message="Loading countries…" />;
  } else if (isError && (!data || data.length === 0)) {
    body = (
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
  } else if (!data || data.length === 0) {
    body = (
      <StateView
        type="empty"
        icon="globe"
        title="No countries found"
        message="The country list came back empty. Pull down to try again."
        actionLabel="Reload"
        onAction={() => void refetch()}
      />
    );
  }

  return (
    <SafeAreaView edges={['top']} style={[styles.flex, { backgroundColor: colors.background }]}>
      <FlatList<CountrySummary>
        data={body ? [] : popular}
        keyExtractor={(item) => item.code}
        renderItem={({ item }) => <CountryCard country={item} onPress={openCountry} />}
        ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
        ListHeaderComponent={header}
        ListEmptyComponent={body ? <View style={{ minHeight: 280 }}>{body}</View> : undefined}
        contentContainerStyle={{
          paddingHorizontal: spacing.xl,
          paddingTop: spacing.lg,
          paddingBottom: 120,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !isLoading}
            onRefresh={() => void refetch()}
            tintColor={colors.accent}
            colors={[colors.accent]}
          />
        }
      />
    </SafeAreaView>
  );
}

function SectionTitle({
  title,
  actionLabel,
  onAction,
}: {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const { colors, typography } = useTheme();
  return (
    <View style={[styles.row, { justifyContent: 'space-between' }]}>
      <Text style={[typography.heading, { color: colors.text }]} accessibilityRole="header">
        {title}
      </Text>
      {actionLabel && onAction && (
        <Pressable
          onPress={onAction}
          accessibilityRole="button"
          hitSlop={12}
          style={{ minHeight: 32, justifyContent: 'center' }}
        >
          <Text style={[typography.subheading, { color: colors.accent }]}>{actionLabel}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center' },
});
