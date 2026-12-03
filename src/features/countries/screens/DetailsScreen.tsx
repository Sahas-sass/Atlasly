import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useMemo, useState } from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconButton, Screen, StateView } from '@/components';
import { FavouriteButton } from '@/features/favourites/components/FavouriteButton';
import type { DetailsScreenProps } from '@/navigation/types';
import { getErrorMessage } from '@/services/errors';
import { palette, useTheme } from '@/theme';

import { useGetCountriesQuery, useGetCountryByCodeQuery } from '../api/countriesApi';
import { photoSource, photoTitlesFor, useGetPlacePhotoQuery } from '../api/photosApi';
import { FlagImage } from '../components/FlagImage';
import type { CountryDetails } from '../types';
import {
  formatArea,
  formatCurrencies,
  formatList,
  formatNumber,
  formatPopulation,
} from '../utils/country';

/**
 * Receives only the country code (typed route param) and loads its own data,
 * so it works the same from Home, Explore, Favourites or a neighbouring country.
 */
export function DetailsScreen({ navigation, route }: DetailsScreenProps) {
  const { code } = route.params;
  const { data, isLoading, isError, error, refetch } = useGetCountryByCodeQuery(code);
  const notFound =
    (!isLoading && !isError && data === null) ||
    (isError && 'status' in error && error.status === 404);

  if (!data && (isLoading || isError || notFound)) {
    return (
      <Screen edges={['top', 'bottom']}>
        <IconButton icon="chevron-left" accessibilityLabel="Go back" onPress={navigation.goBack} />
        {isLoading ? (
          <StateView type="loading" message="Loading country…" />
        ) : notFound ? (
          <StateView
            type="empty"
            icon="map"
            title="Country not found"
            message={`We couldn't find a country with the code "${code}".`}
            actionLabel="Go back"
            onAction={navigation.goBack}
          />
        ) : (
          <StateView
            type="error"
            message={getErrorMessage(error, 'We could not load this country.')}
            onRetry={() => void refetch()}
          />
        )}
      </Screen>
    );
  }

  if (!data) return null;

  return (
    <CountryView
      country={data}
      onBack={navigation.goBack}
      onOpenCountry={(next) => navigation.push('Details', { code: next })}
    />
  );
}

function CountryView({
  country,
  onBack,
  onOpenCountry,
}: {
  country: CountryDetails;
  onBack: () => void;
  onOpenCountry: (code: string) => void;
}) {
  const { colors, radius, shadows, spacing, typography } = useTheme();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const heroHeight = Math.round(Math.min(Math.max(height * 0.42, 280), 420));

  const { data: photo, isFetching: photoLoading } = useGetPlacePhotoQuery({
    titles: photoTitlesFor(country),
  });
  const [photoFailed, setPhotoFailed] = useState(false);
  const showPhoto = !!photo && !photoFailed;

  // Neighbour names come from the cached country list (no extra request if Home loaded it).
  const { data: allCountries } = useGetCountriesQuery();
  const neighbours = useMemo(() => {
    const byCode = new Map((allCountries ?? []).map((c) => [c.code, c]));
    return country.borders.map((b) => ({
      code: b,
      name: byCode.get(b)?.name ?? b,
      emoji: byCode.get(b)?.flagEmoji ?? '',
    }));
  }, [allCountries, country.borders]);

  const facts: { icon: keyof typeof Feather.glyphMap; label: string; value: string }[] = [
    { icon: 'map-pin', label: 'Capital', value: country.capital ?? '—' },
    { icon: 'users', label: 'Population', value: formatPopulation(country.population) },
    { icon: 'maximize', label: 'Area', value: formatArea(country.area) },
    { icon: 'globe', label: 'Region', value: country.subregion ?? country.region },
  ];

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + spacing.xxl }}
      >
        {/* Hero: Wikimedia Commons photo, or the flag on navy when there is none */}
        <View style={{ height: heroHeight, backgroundColor: palette.navy800 }}>
          {showPhoto ? (
            <Image
              source={photoSource(photo)}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              transition={300}
              cachePolicy="memory-disk"
              onError={() => setPhotoFailed(true)}
              accessible
              accessibilityLabel={`Travel photo from ${country.name}`}
            />
          ) : (
            !photoLoading && (
              <View style={[StyleSheet.absoluteFill, styles.center]}>
                <FlagImage
                  uri={country.flagUrl}
                  emoji={country.flagEmoji}
                  name={country.name}
                  width={200}
                  height={130}
                />
              </View>
            )
          )}
          <LinearGradient
            colors={['rgba(11,20,38,0.55)', 'transparent', 'rgba(11,20,38,0.9)']}
            locations={[0, 0.35, 1]}
            style={StyleSheet.absoluteFill}
          />

          <View
            style={[
              styles.topBar,
              {
                top: insets.top + spacing.sm,
                paddingHorizontal: spacing.xl,
                justifyContent: 'space-between',
              },
            ]}
          >
            <IconButton icon="chevron-left" accessibilityLabel="Go back" onPress={onBack} />
            <FavouriteButton country={country} variant="solid" />
          </View>

          <View style={[styles.heroText, { padding: spacing.xl, gap: spacing.xs }]}>
            <View style={[styles.row, { gap: spacing.sm }]}>
              <FlagImage
                uri={country.flagUrl}
                emoji={country.flagEmoji}
                name={country.name}
                width={36}
                height={24}
              />
              <Text style={[typography.caption, { color: palette.cream200 }]}>
                {country.code} · {country.region}
              </Text>
            </View>
            <Text style={[typography.hero, { color: palette.white }]} accessibilityRole="header">
              {country.name}
            </Text>
            {country.officialName !== country.name && (
              <Text style={[typography.body, { color: palette.cream200 }]}>
                {country.officialName}
              </Text>
            )}
          </View>
        </View>

        <View style={{ padding: spacing.xl, gap: spacing.xl }}>
          {/* Quick facts */}
          <View style={[styles.grid, { gap: spacing.md }]}>
            {facts.map((fact) => (
              <View
                key={fact.label}
                accessible
                accessibilityLabel={`${fact.label}: ${fact.value}`}
                style={[
                  styles.tile,
                  shadows.card,
                  {
                    backgroundColor: colors.surface,
                    borderRadius: radius.lg,
                    padding: spacing.lg,
                    gap: spacing.xs,
                  },
                ]}
              >
                <Feather name={fact.icon} size={18} color={colors.accent} />
                <Text style={[typography.caption, { color: colors.textMuted }]}>{fact.label}</Text>
                <Text style={[typography.subheading, { color: colors.text }]} numberOfLines={2}>
                  {fact.value}
                </Text>
              </View>
            ))}
          </View>

          {country.description && (
            <Section title="About">
              <Text style={[typography.body, { color: colors.text }]}>{country.description}</Text>
            </Section>
          )}

          <Section title="Good to know">
            <InfoRow
              icon="dollar-sign"
              label="Currency"
              value={formatCurrencies(country.currencies)}
            />
            <InfoRow
              icon="message-circle"
              label="Languages"
              value={formatList(country.languages)}
            />
            <InfoRow icon="clock" label="Time zones" value={formatList(country.timezones)} />
            <InfoRow
              icon="phone"
              label="Calling code"
              value={formatList(country.callingCodes.map((c) => `+${c}`))}
            />
            <InfoRow
              icon="users"
              label="Exact population"
              value={formatNumber(country.population)}
            />
            <InfoRow
              icon="anchor"
              label="Coastline"
              value={country.landlocked ? 'Landlocked' : 'Has a coastline'}
            />
          </Section>

          {neighbours.length > 0 && (
            <Section title="Neighbouring countries">
              <View style={[styles.wrap, { gap: spacing.sm }]}>
                {neighbours.map((n) => (
                  <Pressable
                    key={n.code}
                    onPress={() => onOpenCountry(n.code)}
                    accessibilityRole="button"
                    accessibilityLabel={`Open ${n.name}`}
                    style={({ pressed }) => ({
                      minHeight: 40,
                      justifyContent: 'center',
                      paddingHorizontal: spacing.md,
                      borderRadius: radius.pill,
                      backgroundColor: colors.surface,
                      borderWidth: 1,
                      borderColor: colors.border,
                      opacity: pressed ? 0.7 : 1,
                    })}
                  >
                    <Text style={[typography.subheading, { color: colors.text }]}>
                      {n.emoji} {n.name}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </Section>
          )}

          {(country.mapsUrl || country.wikipediaUrl) && (
            <View style={[styles.row, { gap: spacing.md }]}>
              {country.mapsUrl && <LinkButton icon="map" label="Open map" url={country.mapsUrl} />}
              {country.wikipediaUrl && (
                <LinkButton icon="book-open" label="Wikipedia" url={country.wikipediaUrl} />
              )}
            </View>
          )}

          {showPhoto && (
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              Photo: Wikimedia Commons, via Wikipedia.
            </Text>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const { colors, spacing, typography } = useTheme();
  return (
    <View style={{ gap: spacing.md }}>
      <Text style={[typography.heading, { color: colors.text }]} accessibilityRole="header">
        {title}
      </Text>
      {children}
    </View>
  );
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  value: string;
}) {
  const { colors, spacing, typography } = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={`${label}: ${value}`}
      style={[styles.row, { gap: spacing.md, alignItems: 'flex-start' }]}
    >
      <Feather name={icon} size={16} color={colors.accent} style={{ marginTop: 3 }} />
      <View style={{ flex: 1 }}>
        <Text style={[typography.caption, { color: colors.textMuted }]}>{label}</Text>
        <Text style={[typography.body, { color: colors.text }]}>{value}</Text>
      </View>
    </View>
  );
}

function LinkButton({
  icon,
  label,
  url,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  url: string;
}) {
  const { colors, radius, spacing, typography } = useTheme();
  return (
    <Pressable
      onPress={() => Linking.openURL(url).catch(() => {})}
      accessibilityRole="link"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.row,
        styles.flex,
        {
          minHeight: 48,
          justifyContent: 'center',
          gap: spacing.sm,
          borderRadius: radius.pill,
          borderWidth: 1,
          borderColor: colors.primary,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <Feather name={icon} size={16} color={colors.primary} />
      <Text style={[typography.subheading, { color: colors.primary }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center' },
  center: { alignItems: 'center', justifyContent: 'center' },
  topBar: { position: 'absolute', left: 0, right: 0, flexDirection: 'row' },
  heroText: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  tile: { flexBasis: '47%', flexGrow: 1 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
});
