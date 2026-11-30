import { Feather } from '@expo/vector-icons';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { fontAssets, ThemeProvider, useTheme } from '@/theme';

function Placeholder() {
  const { colors, spacing, typography } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: colors.background, gap: spacing.md }]}>
      <Feather name="globe" size={48} color={colors.accent} />
      <Text style={[typography.hero, { color: colors.text }]}>Atlasly</Text>
      <Text style={[typography.body, { color: colors.textMuted }]}>Explore the world.</Text>
      <StatusBar style="auto" />
    </View>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts(fontAssets);
  if (!fontsLoaded) return null;

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <Placeholder />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
