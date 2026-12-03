import { Feather } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FavouriteButton } from '@/features/favourites/components/FavouriteButton';
import { useTheme } from '@/theme';

import type { CountrySummary } from '../types';
import { formatPopulation } from '../utils/country';
import { FlagImage } from './FlagImage';

type Props = {
  country: CountrySummary;
  onPress: (code: string) => void;
};

/** List row: flag, name, capital · region, and population. Memoised for long FlatLists. */
export const CountryCard = memo(function CountryCard({ country, onPress }: Props) {
  const { colors, radius, shadows, spacing, typography } = useTheme();
  const place = [country.capital, country.region].filter(Boolean).join(' · ');

  return (
    <Pressable
      onPress={() => onPress(country.code)}
      accessibilityRole="button"
      accessibilityLabel={`${country.name}${country.capital ? `, capital ${country.capital}` : ''}, ${country.region}`}
      accessibilityHint="Opens country details"
      testID={`country-card-${country.code}`}
      style={({ pressed }) => [
        styles.row,
        shadows.card,
        {
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          padding: spacing.md,
          gap: spacing.md,
          opacity: pressed ? 0.85 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
      ]}
    >
      <FlagImage
        uri={country.flagUrl}
        emoji={country.flagEmoji}
        name={country.name}
        width={64}
        height={44}
      />

      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[typography.subheading, { color: colors.text }]} numberOfLines={1}>
          {country.name}
        </Text>
        <View style={[styles.row, { gap: spacing.xs }]}>
          <Feather name="map-pin" size={12} color={colors.accent} />
          <Text
            style={[typography.caption, { color: colors.textMuted, flex: 1 }]}
            numberOfLines={1}
          >
            {place}
          </Text>
        </View>
      </View>

      <View style={{ alignItems: 'flex-end', gap: 2 }}>
        <Text style={[typography.subheading, { color: colors.text }]}>
          {formatPopulation(country.population)}
        </Text>
        <Text style={[typography.caption, { color: colors.textMuted }]}>people</Text>
      </View>
      <FavouriteButton country={country} variant="ghost" />
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
});
