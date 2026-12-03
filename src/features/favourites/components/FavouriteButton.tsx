import { Feather } from '@expo/vector-icons';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import type { CountrySummary } from '@/features/countries/types';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { TOUCH_TARGET, useTheme } from '@/theme';

import { selectIsFavourite, toggleFavourite } from '../favouritesSlice';

type Props = {
  country: CountrySummary;
  /** "solid" = circular card button (over photos); "ghost" = inline list button. */
  variant?: 'solid' | 'ghost';
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

/** 48dp heart toggle button backed by the Redux favourites slice. */
export function FavouriteButton({ country, variant = 'ghost', style, testID }: Props) {
  const { colors, shadows } = useTheme();
  const dispatch = useAppDispatch();
  const isFav = useAppSelector(selectIsFavourite(country.code));

  const backgroundColor =
    variant === 'solid'
      ? isFav
        ? colors.danger
        : colors.surface
      : isFav
        ? 'rgba(214, 69, 69, 0.14)'
        : 'transparent';

  const iconColor =
    variant === 'solid'
      ? isFav
        ? colors.onPrimary
        : colors.text
      : isFav
        ? colors.danger
        : colors.textMuted;

  return (
    <Pressable
      onPress={() => dispatch(toggleFavourite(country))}
      accessibilityRole="button"
      accessibilityState={{ selected: isFav }}
      accessibilityLabel={
        isFav ? `Remove ${country.name} from favourites` : `Add ${country.name} to favourites`
      }
      hitSlop={4}
      testID={testID ?? `favourite-${country.code}`}
      style={({ pressed }) => [
        styles.base,
        variant === 'solid' && shadows.card,
        { backgroundColor, opacity: pressed ? 0.7 : 1 },
        style,
      ]}
    >
      <Feather name="heart" size={20} color={iconColor} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    borderRadius: TOUCH_TARGET / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
