import { Feather } from '@expo/vector-icons';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TOUCH_TARGET, useTheme } from '@/theme';

import type { MainTabParamList } from './types';

const ICONS: Record<keyof MainTabParamList, keyof typeof Feather.glyphMap> = {
  HomeTab: 'home',
  ExploreTab: 'compass',
  FavouritesTab: 'heart',
  ProfileTab: 'user',
};

/** Nested screens that are full-bleed, so the tab bar is hidden on them. */
const HIDDEN_ON = ['Details'];

/** Floating rounded tab bar with a navy pill behind the active tab. */
export function FloatingTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const { colors, spacing, radius, typography, shadows } = useTheme();
  const insets = useSafeAreaInsets();

  const nested = getFocusedRouteNameFromRoute(state.routes[state.index]);
  if (nested && HIDDEN_ON.includes(nested)) return null;

  return (
    <View
      style={[
        styles.bar,
        shadows.card,
        {
          backgroundColor: colors.surface,
          borderRadius: radius.xl,
          marginHorizontal: spacing.lg,
          marginBottom: Math.max(insets.bottom, spacing.md),
          padding: spacing.sm,
        },
      ]}
    >
      {state.routes.map((route, index) => {
        const isFocused = state.index === index;
        const label = descriptors[route.key].options.title ?? route.name;
        const tint = isFocused ? colors.onPrimary : colors.textMuted;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) navigation.navigate(route.name, route.params);
        };

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            accessibilityRole="tab"
            accessibilityState={{ selected: isFocused }}
            accessibilityLabel={label}
            style={[
              styles.item,
              { borderRadius: radius.lg },
              isFocused && { backgroundColor: colors.primary },
            ]}
          >
            <Feather name={ICONS[route.name as keyof MainTabParamList]} size={20} color={tint} />
            <Text style={[typography.caption, { color: tint }]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row' },
  item: {
    flex: 1,
    minHeight: TOUCH_TARGET + 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
});
