import { Text, View } from 'react-native';

import { Button, IconButton, Logo, Screen } from '@/components';
import type { AuthScreenProps } from '@/navigation/types';
import { useTheme } from '@/theme';

import { useSession } from '../SessionProvider';

/** Placeholder: form, validation and DummyJSON login are added in the authentication part. */
export function LoginScreen({ navigation, route }: AuthScreenProps<'Login'>) {
  const { colors, spacing, typography } = useTheme();
  const { signIn } = useSession();

  return (
    <Screen scroll>
      <IconButton icon="arrow-left" accessibilityLabel="Go back" onPress={navigation.goBack} />
      <View style={{ alignItems: 'center', gap: spacing.md, marginVertical: spacing.xxl }}>
        <Logo size={64} />
        <Text style={[typography.title, { color: colors.text }]}>Welcome back</Text>
        <Text style={[typography.body, { color: colors.textMuted }]}>
          {route.params?.registeredUsername
            ? `Account created for ${route.params.registeredUsername}. Please sign in.`
            : 'Sign in to continue your journey.'}
        </Text>
      </View>
      <View style={{ gap: spacing.md }}>
        <Button label="Sign in" withArrow onPress={signIn} testID="login-submit" />
        <Button
          label="I don't have an account"
          variant="outline"
          onPress={() => navigation.navigate('Register')}
        />
      </View>
    </Screen>
  );
}
