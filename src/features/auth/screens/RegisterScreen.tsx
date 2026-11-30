import { Text, View } from 'react-native';

import { Button, IconButton, Screen } from '@/components';
import type { AuthScreenProps } from '@/navigation/types';
import { useTheme } from '@/theme';

/** Placeholder: form, validation and DummyJSON registration are added in the authentication part. */
export function RegisterScreen({ navigation }: AuthScreenProps<'Register'>) {
  const { colors, spacing, typography } = useTheme();

  return (
    <Screen scroll>
      <IconButton icon="arrow-left" accessibilityLabel="Go back" onPress={navigation.goBack} />
      <View style={{ gap: spacing.md, marginVertical: spacing.xxl }}>
        <Text style={[typography.title, { color: colors.text }]}>Create your account</Text>
        <Text style={[typography.body, { color: colors.textMuted }]}>
          Start building your travel wishlist.
        </Text>
      </View>
      <Button
        label="Create account"
        withArrow
        onPress={() => navigation.navigate('Login', { registeredUsername: 'traveller' })}
      />
    </Screen>
  );
}
