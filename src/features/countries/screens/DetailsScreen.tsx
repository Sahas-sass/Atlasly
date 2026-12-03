import { Feather } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useRef, useState } from 'react';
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

import { Button, IconButton, Screen, StateView } from '@/components';
import { FavouriteButton } from '@/features/favourites/components/FavouriteButton';
import { selectFavourites } from '@/features/favourites/favouritesSlice';
import type { DetailsScreenProps } from '@/navigation/types';
import { getErrorMessage } from '@/services/errors';
import { useAppSelector } from '@/store/hooks';
import { palette, useTheme } from '@/theme';

import { useGetCountriesQuery, useGetCountryByCodeQuery } from '../api/countriesApi';
import { photoSource, photoTitlesFor, useGetPlacePhotoQuery } from '../api/photosApi';
import { FlagImage } from '../components/FlagImage';
import type { CountryDetails, CountrySummary } from '../types';
import {
  formatArea,
  formatCurrencies,
  formatList,
  formatLocalTime,
  formatNumber,
  formatPopulation,
} from '../utils/country';

function summaryToDetailsFallback(summary: CountrySummary): CountryDetails {
  return {
    ...summary,
    area: summary.area ?? null,
    currencies: [],
    languages: [],
    timezones: [],
    borders: [],
    continents: [],
    callingCodes: [],
    landlocked: summary.landlocked === true,
    description: null,
    flagDescription: null,
    mapsUrl: null,
    wikipediaUrl: null,
  };
}

/**
 * Receives only the country code (typed route param) and loads its own data,
 * falling back to cached summary data offline if full details were not cached yet.
 */
export function DetailsScreen({ navigation, route }: DetailsScreenProps) {
  const { code } = route.params;
  const upperCode = code.toUpperCase();
  const { data, isLoading, isError, error, refetch } = useGetCountryByCodeQuery(upperCode);
  const { data: allCountries } = useGetCountriesQuery();
  const favourites = useAppSelector(selectFavourites);

  const summaryFallback = useMemo(
    () =>
      allCountries?.find((c) => c.code === upperCode) ??
      favourites.find((c) => c.code === upperCode) ??
      null,
    [allCountries, favourites, upperCode],
  );

  const notFound =
    (!isLoading && !isError && data === null) ||
    (isError && 'status' in error && error.status === 404);

  if (!data && isLoading && !summaryFallback) {
    return (
      <Screen edges={['top', 'bottom']}>
        <IconButton icon="chevron-left" accessibilityLabel="Go back" onPress={navigation.goBack} />
        <StateView type="loading" message="Loading country…" />
      </Screen>
    );
  }

  if (!data && (notFound || (isError && !summaryFallback))) {
    return (
      <Screen edges={['top', 'bottom']}>
        <IconButton icon="chevron-left" accessibilityLabel="Go back" onPress={navigation.goBack} />
        {notFound ? (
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

  const country = data ?? (summaryFallback ? summaryToDetailsFallback(summaryFallback) : null);
  if (!country) return null;

  return (
    <CountryView
      country={country}
      summaryOnly={!data}
      onRetry={() => void refetch()}
      onBack={navigation.goBack}
      onOpenCountry={(next) => navigation.push('Details', { code: next })}
    />
  );
}

function CountryView({
  country,
  summaryOnly,
  onRetry,
  onBack,
  onOpenCountry,
}: {
  country: CountryDetails;
  summaryOnly: boolean;
  onRetry: () => void;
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

  // Keep the computed local time updated every 30 seconds while Details is visible.
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    if (country.timezones.length === 0) return undefined;
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, [country.timezones.length]);

  const localTime = useMemo(
    () => formatLocalTime(country.timezones, now),
    [country.timezones, now],
  );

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

  const callingCodeText = formatList(country.callingCodes.map((c) => `+${c}`));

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

          {summaryOnly ? (
            <View
              style={[
                shadows.card,
                {
                  backgroundColor: colors.surface,
                  borderRadius: radius.lg,
                  padding: spacing.lg,
                  gap: spacing.md,
                  borderWidth: 1,
                  borderColor: colors.border,
                },
              ]}
            >
              <View style={[styles.row, { gap: spacing.sm }]}>
                <Feather name="wifi-off" size={18} color={colors.offline} />
                <Text style={[typography.subheading, { color: colors.text }]}>Offline preview</Text>
              </View>
              <Text style={[typography.body, { color: colors.textMuted }]}>
                Connect to the internet to load currencies, languages, time zones and neighbouring
                countries.
              </Text>
              <Button label="Try again" variant="outline" onPress={onRetry} />
            </View>
          ) : (
            <>
              {country.description && (
                <Section title="About">
                  <Text style={[typography.body, { color: colors.text }]}>
                    {country.description}
                  </Text>
                </Section>
              )}

              <Section title="Good to know">
                {country.capital ? (
                  <InfoRow
                    icon="map-pin"
                    label="Capital"
                    value={country.capital}
                    copyValue={country.capital}
                  />
                ) : null}
                {localTime ? (
                  <InfoRow icon="clock" label="Local time now" value={localTime} />
                ) : null}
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
                <InfoRow icon="globe" label="Time zones" value={formatList(country.timezones)} />
                <InfoRow
                  icon="phone"
                  label="Calling code"
                  value={callingCodeText}
                  copyValue={country.callingCodes.length > 0 ? callingCodeText : undefined}
                />
                <InfoRow
                  icon="users"
                  label="Exact population"
                  value={formatNumber(country.population)}
                  copyValue={country.population > 0 ? formatNumber(country.population) : undefined}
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
                          minHeight: 44,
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
                  {country.mapsUrl && (
                    <LinkButton icon="map" label="Open map" url={country.mapsUrl} />
                  )}
                  {country.wikipediaUrl && (
                    <LinkButton icon="book-open" label="Wikipedia" url={country.wikipediaUrl} />
                  )}
                </View>
              )}
            </>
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
  copyValue,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  value: string;
  copyValue?: string;
}) {
  const { colors, radius, spacing, typography } = useTheme();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    if (!copyValue) return;
    await Clipboard.setStringAsync(copyValue);
    setCopied(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), 1500);
  };

  return (
    <View
      accessible={!copyValue}
      accessibilityLabel={`${label}: ${value}`}
      style={[styles.row, { gap: spacing.md, alignItems: 'center' }]}
    >
      <Feather name={icon} size={16} color={colors.accent} />
      <View style={{ flex: 1 }}>
        <Text style={[typography.caption, { color: colors.textMuted }]}>{label}</Text>
        <Text style={[typography.body, { color: colors.text }]}>{value}</Text>
      </View>
      {copyValue ? (
        <Pressable
          onPress={() => void handleCopy()}
          accessibilityRole="button"
          accessibilityLabel={copied ? `${label} copied` : `Copy ${label}`}
          style={({ pressed }) => [
            styles.copyButton,
            {
              borderRadius: radius.pill,
              backgroundColor: colors.surfaceMuted,
              paddingHorizontal: spacing.md,
              opacity: pressed ? 0.7 : 1,
            },
          ]}
        >
          <Feather
            name={copied ? 'check' : 'copy'}
            size={14}
            color={copied ? colors.success : colors.textMuted}
          />
          <Text style={[typography.caption, { color: copied ? colors.success : colors.textMuted }]}>
            {copied ? 'Copied' : 'Copy'}
          </Text>
        </Pressable>
      ) : null}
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
  copyButton: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
});
