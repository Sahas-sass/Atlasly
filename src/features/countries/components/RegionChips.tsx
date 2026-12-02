import { Pressable, ScrollView, Text } from 'react-native';

import { TOUCH_TARGET, useTheme } from '@/theme';

import { REGIONS } from '../utils/country';

type Props = {
  selected: string | null;
  onSelect: (region: string | null) => void;
};

/** Horizontal "All / Africa / Americas / …" filter chips. */
export function RegionChips({ selected, onSelect }: Props) {
  const { colors, radius, spacing, typography } = useTheme();
  const options: (string | null)[] = [null, ...REGIONS];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: spacing.sm, paddingVertical: spacing.xs }}
    >
      {options.map((region) => {
        const active = region === selected;
        const label = region ?? 'All';
        return (
          <Pressable
            key={label}
            onPress={() => onSelect(region)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={region ? `Show ${region}` : 'Show all regions'}
            style={{
              minHeight: TOUCH_TARGET - 8,
              justifyContent: 'center',
              paddingHorizontal: spacing.lg,
              borderRadius: radius.pill,
              borderWidth: 1,
              borderColor: active ? colors.primary : colors.border,
              backgroundColor: active ? colors.primary : colors.surface,
            }}
            hitSlop={4}
          >
            <Text
              style={[typography.subheading, { color: active ? colors.onPrimary : colors.text }]}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
