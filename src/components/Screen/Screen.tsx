import { ScrollView, StyleSheet, View, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { useTheme } from '@/theme';

type Props = {
  children: React.ReactNode;
  /** Wrap content in a ScrollView. */
  scroll?: boolean;
  /** Safe-area edges to pad (default: top only; the tab bar handles the bottom). */
  edges?: Edge[];
  /** Adds bottom space so content isn't hidden behind the floating tab bar. */
  withTabBar?: boolean;
  contentStyle?: ViewStyle;
};

/** Base layout for every screen: themed background, safe area, consistent padding. */
export function Screen({
  children,
  scroll = false,
  edges = ['top'],
  withTabBar = false,
  contentStyle,
}: Props) {
  const { colors, spacing } = useTheme();
  const padding = {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: withTabBar ? 120 : spacing.xl,
  };

  return (
    <SafeAreaView edges={edges} style={[styles.flex, { backgroundColor: colors.background }]}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={[padding, contentStyle]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.flex, padding, contentStyle]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ flex: { flex: 1 } });
