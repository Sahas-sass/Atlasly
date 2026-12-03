import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
  type Theme as NavTheme,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaInsetsContext, useSafeAreaInsets } from 'react-native-safe-area-context';

import { selectAuthStatus } from '@/features/auth/authSlice';
import { OfflineBanner } from '@/features/offline/components/OfflineBanner';
import { selectIsOffline } from '@/features/offline/networkSlice';
import { useAppSelector } from '@/store/hooks';
import { useTheme } from '@/theme';

import { AuthNavigator } from './AuthNavigator';
import { MainTabs } from './MainTabs';
import type { RootStackParamList } from './types';

const Root = createNativeStackNavigator<RootStackParamList>();

/** Switches between the auth flow and the main app based on the Redux auth state. */
export function RootNavigator() {
  const isSignedIn = useAppSelector(selectAuthStatus) === 'signedIn';
  const isOffline = useAppSelector(selectIsOffline);
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  const navTheme = useMemo<NavTheme>(() => {
    const base = theme.dark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: theme.colors.accent,
        background: theme.colors.background,
        card: theme.colors.surface,
        text: theme.colors.text,
        border: theme.colors.border,
      },
    };
  }, [theme]);

  // When the offline banner takes the top safe area, child screens receive top: 0
  // so SafeAreaView / absolute top bars sit cleanly below it with no double gap.
  const childInsets = useMemo(
    () => (isOffline ? { ...insets, top: 0 } : insets),
    [insets, isOffline],
  );

  return (
    <View style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      <OfflineBanner />
      <SafeAreaInsetsContext.Provider value={childInsets}>
        <NavigationContainer theme={navTheme}>
          <Root.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
            {isSignedIn ? (
              <Root.Screen name="Main" component={MainTabs} />
            ) : (
              <Root.Screen name="Auth" component={AuthNavigator} />
            )}
          </Root.Navigator>
        </NavigationContainer>
      </SafeAreaInsetsContext.Provider>
    </View>
  );
}

const styles = StyleSheet.create({ flex: { flex: 1 } });
