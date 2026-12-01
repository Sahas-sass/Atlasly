import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm, type FieldPath } from 'react-hook-form';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  View,
  type TextInputProps,
} from 'react-native';

import { Button, IconButton, Screen, TextField } from '@/components';
import type { AuthScreenProps } from '@/navigation/types';
import { getErrorMessage } from '@/services/errors';
import { TOUCH_TARGET, useTheme } from '@/theme';

import { useRegisterMutation } from '../api/authApi';
import { FormMessage } from '../components/FormMessage';
import { registerSchema, type RegisterFormValues } from '../validation/schemas';

type FieldConfig = {
  name: FieldPath<RegisterFormValues>;
  label: string;
  icon: 'user' | 'at-sign' | 'mail' | 'lock';
  placeholder: string;
  secure?: boolean;
  inputProps?: TextInputProps;
};

const FIELDS: FieldConfig[] = [
  {
    name: 'firstName',
    label: 'First name',
    icon: 'user',
    placeholder: 'Emily',
    inputProps: { autoComplete: 'given-name', textContentType: 'givenName' },
  },
  {
    name: 'lastName',
    label: 'Last name',
    icon: 'user',
    placeholder: 'Johnson',
    inputProps: { autoComplete: 'family-name', textContentType: 'familyName' },
  },
  {
    name: 'username',
    label: 'Username',
    icon: 'at-sign',
    placeholder: 'emily.travels',
    inputProps: { autoCapitalize: 'none', autoCorrect: false, autoComplete: 'username-new' },
  },
  {
    name: 'email',
    label: 'Email',
    icon: 'mail',
    placeholder: 'you@example.com',
    inputProps: {
      autoCapitalize: 'none',
      autoCorrect: false,
      keyboardType: 'email-address',
      autoComplete: 'email',
      textContentType: 'emailAddress',
    },
  },
  {
    name: 'password',
    label: 'Password',
    icon: 'lock',
    placeholder: 'At least 8 characters',
    secure: true,
    inputProps: { autoCapitalize: 'none', autoComplete: 'new-password' },
  },
  {
    name: 'confirmPassword',
    label: 'Confirm password',
    icon: 'lock',
    placeholder: 'Repeat your password',
    secure: true,
    inputProps: { autoCapitalize: 'none', autoComplete: 'new-password' },
  },
];

/** Sign-up is simulated by DummyJSON (POST /users/add); on success the user is sent to Login. */
export function RegisterScreen({ navigation }: AuthScreenProps<'Register'>) {
  const { colors, spacing, typography } = useTheme();
  const [register, { isLoading, error }] = useRegisterMutation();

  const { control, handleSubmit } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
    mode: 'onTouched',
  });

  const onSubmit = handleSubmit(async ({ confirmPassword: _confirm, ...values }) => {
    try {
      const user = await register(values).unwrap();
      navigation.navigate('Login', { registeredUsername: user.username });
    } catch {
      // Shown from the mutation state below.
    }
  });

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Screen scroll>
        <IconButton icon="arrow-left" accessibilityLabel="Go back" onPress={navigation.goBack} />

        <View style={{ gap: spacing.sm, marginVertical: spacing.xl }}>
          <Text style={[typography.title, { color: colors.text }]}>
            Create your{'\n'}
            <Text style={{ color: colors.accent }}>account</Text>
          </Text>
          <Text style={[typography.body, { color: colors.textMuted }]}>
            Start building your travel wishlist.
          </Text>
        </View>

        <View style={{ gap: spacing.lg }}>
          {error ? <FormMessage tone="error" message={getErrorMessage(error)} /> : null}

          {FIELDS.map(({ name, label, icon, placeholder, secure, inputProps }) => (
            <Controller
              key={name}
              control={control}
              name={name}
              render={({ field, fieldState }) => (
                <TextField
                  ref={field.ref}
                  label={label}
                  icon={icon}
                  placeholder={placeholder}
                  secureToggle={secure}
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  error={fieldState.error?.message}
                  testID={`register-${name}`}
                  {...inputProps}
                />
              )}
            />
          ))}

          <Button
            label="Create account"
            withArrow
            loading={isLoading}
            onPress={onSubmit}
            style={{ marginTop: spacing.sm }}
            testID="register-submit"
          />

          <Pressable
            onPress={() => navigation.navigate('Login')}
            accessibilityRole="link"
            style={{ minHeight: TOUCH_TARGET, justifyContent: 'center' }}
          >
            <Text style={[typography.body, { color: colors.textMuted, textAlign: 'center' }]}>
              Already have an account?{' '}
              <Text style={[typography.subheading, { color: colors.accent }]}>Sign in</Text>
            </Text>
          </Pressable>
        </View>
      </Screen>
    </KeyboardAvoidingView>
  );
}
