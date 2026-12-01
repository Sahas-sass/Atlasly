import { zodResolver } from '@hookform/resolvers/zod';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, type ComponentRef } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type TextInput,
} from 'react-native';

import { Button, IconButton, Logo, Screen, TextField } from '@/components';
import type { AuthScreenProps } from '@/navigation/types';
import { getErrorMessage, isInvalidCredentials } from '@/services/errors';
import { useAppDispatch } from '@/store/hooks';
import { gradients, TOUCH_TARGET, useTheme } from '@/theme';

import { useLoginMutation } from '../api/authApi';
import { startSession } from '../authSlice';
import { DEMO_ACCOUNT, SIMULATED_SIGNUP_NOTE } from '../constants';
import { FormMessage } from '../components/FormMessage';
import { loginSchema, type LoginFormValues } from '../validation/schemas';

const bannerImage = require('../../../../assets/images/moraine-lake.jpg');

export function LoginScreen({ navigation, route }: AuthScreenProps<'Login'>) {
  const { colors, radius, spacing, typography } = useTheme();
  const dispatch = useAppDispatch();
  const [login, { isLoading, error, reset }] = useLoginMutation();
  const passwordRef = useRef<ComponentRef<typeof TextInput> | null>(null);

  const registeredUsername = route.params?.registeredUsername;

  const { control, handleSubmit, setValue } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: registeredUsername ?? '', password: '' },
    mode: 'onTouched',
  });

  // Coming back from Register reuses this screen, so prefill the new username here too.
  useEffect(() => {
    if (registeredUsername) setValue('username', registeredUsername);
  }, [registeredUsername, setValue]);

  const onSubmit = handleSubmit(async (values) => {
    try {
      const session = await login(values).unwrap();
      // Saves the token to SecureStore; RootNavigator then switches to the main tabs.
      await dispatch(startSession(session)).unwrap();
    } catch {
      // The API error is shown from the mutation state below.
    }
  });

  /** Typing again hides the previous server error. */
  const clearServerError = () => {
    if (error) reset();
  };

  /** Fills in the built-in DummyJSON user (new sign-ups are not saved by the API). */
  const fillDemoAccount = () => {
    clearServerError();
    setValue('username', DEMO_ACCOUNT.username, { shouldValidate: true });
    setValue('password', DEMO_ACCOUNT.password, { shouldValidate: true });
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Screen scroll>
        <View style={[styles.banner, { borderRadius: radius.xl }]}>
          <Image
            source={bannerImage}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            accessible
            accessibilityLabel="Moraine Lake in the Canadian Rockies"
          />
          <LinearGradient colors={gradients.imageFade} style={StyleSheet.absoluteFill} />
          <IconButton
            icon="arrow-left"
            accessibilityLabel="Go back"
            onPress={navigation.goBack}
            style={{ margin: spacing.md }}
          />
          <View style={[styles.bannerLogo, { padding: spacing.lg }]}>
            <Logo size={40} tone="light" withWordmark />
          </View>
        </View>

        <View style={{ alignItems: 'center', gap: spacing.sm, marginVertical: spacing.xl }}>
          <Text style={[typography.title, { color: colors.text }]}>Welcome back</Text>
          <Text style={[typography.body, { color: colors.textMuted, textAlign: 'center' }]}>
            Sign in to continue your journey.
          </Text>
        </View>

        <View style={{ gap: spacing.lg }}>
          {registeredUsername && !error ? (
            <FormMessage
              tone="success"
              message={`Account created for ${registeredUsername}. ${SIMULATED_SIGNUP_NOTE}`}
            />
          ) : null}
          {error ? (
            <FormMessage
              tone="error"
              message={
                isInvalidCredentials(error)
                  ? `Invalid username or password. ${SIMULATED_SIGNUP_NOTE}`
                  : getErrorMessage(error)
              }
            />
          ) : null}

          <Controller
            control={control}
            name="username"
            render={({ field, fieldState }) => (
              <TextField
                ref={field.ref}
                label="Username"
                icon="user"
                placeholder="e.g. emilys"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="username"
                textContentType="username"
                returnKeyType="next"
                value={field.value}
                onChangeText={(text) => {
                  clearServerError();
                  field.onChange(text);
                }}
                onBlur={field.onBlur}
                onSubmitEditing={() => passwordRef.current?.focus()}
                error={fieldState.error?.message}
                testID="login-username"
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field, fieldState }) => (
              <TextField
                ref={(input) => {
                  field.ref(input);
                  passwordRef.current = input;
                }}
                label="Password"
                icon="lock"
                placeholder="Your password"
                secureToggle
                autoCapitalize="none"
                autoComplete="password"
                textContentType="password"
                returnKeyType="go"
                value={field.value}
                onChangeText={(text) => {
                  clearServerError();
                  field.onChange(text);
                }}
                onBlur={field.onBlur}
                onSubmitEditing={() => onSubmit()}
                error={fieldState.error?.message}
                testID="login-password"
              />
            )}
          />

          <Button
            label="Sign in"
            withArrow
            loading={isLoading}
            onPress={onSubmit}
            style={{ marginTop: spacing.sm }}
            testID="login-submit"
          />

          <Button
            label="Use demo account"
            variant="outline"
            onPress={fillDemoAccount}
            testID="login-demo"
          />
          <Text style={[typography.caption, { color: colors.textMuted, textAlign: 'center' }]}>
            Demo login: {DEMO_ACCOUNT.username} / {DEMO_ACCOUNT.password}
          </Text>

          <Pressable
            onPress={() => navigation.navigate('Register')}
            accessibilityRole="link"
            style={{ minHeight: TOUCH_TARGET, justifyContent: 'center' }}
          >
            <Text style={[typography.body, { color: colors.textMuted, textAlign: 'center' }]}>
              New to Atlasly?{' '}
              <Text style={[typography.subheading, { color: colors.accent }]}>
                Create an account
              </Text>
            </Text>
          </Pressable>
        </View>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  banner: { height: 200, overflow: 'hidden', justifyContent: 'space-between' },
  bannerLogo: { alignItems: 'flex-start' },
});
