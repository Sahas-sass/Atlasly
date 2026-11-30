import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Logo } from '@/components';
import type { AuthScreenProps } from '@/navigation/types';
import { palette, useTheme } from '@/theme';

/** First screen of the auth flow. A full-screen travel photo is added with the auth UI. */
export function WelcomeScreen({ navigation }: AuthScreenProps<'Welcome'>) {
  const { spacing, typography, colors } = useTheme();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: palette.navy800 }]}>
      <StatusBar style="light" />
      <View style={[styles.top, { paddingTop: spacing.xxl }]}>
        <Logo size={56} tone="light" withWordmark />
      </View>

      <View style={{ padding: spacing.xl, gap: spacing.md }}>
        <Text style={[typography.hero, styles.center, { color: palette.white }]}>
          Your Journey{'\n'}
          <Text style={{ color: colors.accent }}>Starts Here</Text>
        </Text>
        <Text style={[typography.body, styles.center, { color: palette.cream200 }]}>
          Discover 250 countries, their capitals, cultures and currencies — even offline.
        </Text>
        <Button
          label="Let's Explore"
          withArrow
          onPress={() => navigation.navigate('Login')}
          style={{ marginTop: spacing.lg }}
          testID="welcome-explore"
        />
        <Button
          label="Create an account"
          variant="outline"
          onPress={() => navigation.navigate('Register')}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'space-between' },
  top: { alignItems: 'center' },
  center: { textAlign: 'center' },
});
