import { Text, View } from 'react-native';

import { Button, Screen } from '@/components';
import { logout } from '@/features/auth/authSlice';
import type { ProfileScreenProps } from '@/navigation/types';
import { useAppDispatch } from '@/store/hooks';
import { useTheme } from '@/theme';

/** Placeholder: user details and dark-mode toggle come in later parts. */
export function ProfileScreen(_props: ProfileScreenProps) {
  const { colors, spacing, typography } = useTheme();
  const dispatch = useAppDispatch();

  return (
    <Screen withTabBar>
      <Text style={[typography.title, { color: colors.text }]}>Profile</Text>
      <View style={{ flex: 1, justifyContent: 'flex-end', paddingBottom: spacing.xl }}>
        <Button
          label="Log out"
          variant="primary"
          onPress={() => dispatch(logout())}
          testID="logout"
        />
      </View>
    </Screen>
  );
}
