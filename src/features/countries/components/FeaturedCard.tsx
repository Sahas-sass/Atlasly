import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FavouriteButton } from '@/features/favourites/components/FavouriteButton';
import { gradients, useTheme } from '@/theme';

import { photoSource, photoTitlesFor, useGetPlacePhotoQuery } from '../api/photosApi';
import type { CountrySummary } from '../types';
import { FlagImage } from './FlagImage';

type Props = {
  country: CountrySummary;
  onPress: (code: string) => void;
  width?: number;
};

/** Tall photo card for the Home carousel. Falls back to a big flag when no photo loads. */
export function FeaturedCard({ country, onPress, width = 220 }: Props) {
  const { colors, radius, shadows, spacing, typography } = useTheme();
  const { data: photo } = useGetPlacePhotoQuery({ titles: photoTitlesFor(country), width: 640 });
  const [failed, setFailed] = useState(false);
  const showPhoto = !!photo && !failed;

  return (
    <Pressable
      onPress={() => onPress(country.code)}
      accessibilityRole="button"
      accessibilityLabel={`${country.name}, ${country.region}`}
      accessibilityHint="Opens country details"
      testID={`featured-${country.code}`}
      style={({ pressed }) => [
        shadows.card,
        {
          width,
          height: width * 1.3,
          borderRadius: radius.xl,
          backgroundColor: colors.primary,
          overflow: 'hidden',
          transform: [{ scale: pressed ? 0.97 : 1 }],
        },
      ]}
    >
      {showPhoto ? (
        <Image
          source={photoSource(photo)}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={250}
          cachePolicy="memory-disk"
          onError={() => setFailed(true)}
        />
      ) : (
        <View style={[StyleSheet.absoluteFill, styles.center]}>
          <FlagImage
            uri={country.flagUrl}
            emoji={country.flagEmoji}
            name={country.name}
            width={width * 0.6}
            height={width * 0.4}
          />
        </View>
      )}
      <LinearGradient colors={gradients.imageFade} style={StyleSheet.absoluteFill} />

      <FavouriteButton
        country={country}
        variant="solid"
        style={[styles.favourite, { top: spacing.md, right: spacing.md }]}
      />

      <View style={[styles.footer, { padding: spacing.lg, gap: spacing.xs }]}>
        <Text style={[typography.heading, { color: colors.textOnImage }]} numberOfLines={1}>
          {country.flagEmoji} {country.name}
        </Text>
        <View style={[styles.row, { gap: spacing.xs }]}>
          <Feather name="map-pin" size={12} color={colors.accent} />
          <Text style={[typography.caption, { color: colors.textOnImage }]} numberOfLines={1}>
            {country.capital ?? country.region}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  favourite: { position: 'absolute' },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  row: { flexDirection: 'row', alignItems: 'center' },
});
