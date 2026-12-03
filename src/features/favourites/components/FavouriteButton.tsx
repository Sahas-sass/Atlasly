import { Feather } from '@expo/vector-icons';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';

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

/** 48dp Reanimated heart toggle button backed by the Redux favourites slice. */
export function FavouriteButton({ country, variant = 'ghost', style, testID }: Props) {
  const { colors, shadows } = useTheme();
  const dispatch = useAppDispatch();
  const isFav = useAppSelector(selectIsFavourite(country.code));
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  const handlePress = () => {
    const next = !isFav;
    scale.set(
      next
        ? withSequence(
            withSpring(1.28, { damping: 8, stiffness: 360 }),
            withSpring(1, { damping: 12, stiffness: 260 }),
          )
        : withSequence(
            withSpring(0.86, { damping: 14, stiffness: 320 }),
            withSpring(1, { damping: 14, stiffness: 260 }),
          ),
    );
    dispatch(toggleFavourite(country));
  };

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
      onPress={handlePress}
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
        { backgroundColor, opacity: pressed ? 0.75 : 1 },
        style,
      ]}
    >
      <Animated.View style={animatedStyle}>
        <Feather name="heart" size={20} color={iconColor} />
      </Animated.View>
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
