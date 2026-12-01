import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Logo } from '@/components';
import type { AuthScreenProps } from '@/navigation/types';
import { palette, useTheme } from '@/theme';

const heroImage = require('../../../../assets/images/moraine-lake.jpg');

/** First screen of the auth flow: full-screen travel photo with a navy fade for the text. */
export function WelcomeScreen({ navigation }: AuthScreenProps<'Welcome'>) {
  const { spacing, typography, colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: palette.navy900 }]}>
      <StatusBar style="light" />
      <Image
        source={heroImage}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        contentPosition="top"
        accessible
        accessibilityLabel="Moraine Lake in the Canadian Rockies"
      />
      <LinearGradient
        colors={['rgba(11,20,38,0.35)', 'transparent', 'rgba(11,20,38,0.92)', palette.navy900]}
        locations={[0, 0.3, 0.65, 1]}
        style={StyleSheet.absoluteFill}
      />

      <SafeAreaView style={styles.content}>
        <View style={[styles.top, { paddingTop: spacing.xl }]}>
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
            onDark
          />
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, justifyContent: 'space-between' },
  top: { alignItems: 'center' },
  center: { textAlign: 'center' },
});
