import { setupListeners } from '@reduxjs/toolkit/query';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';

import { restoreSession, selectAuthStatus } from '@/features/auth/authSlice';
import { hydrateFavourites } from '@/features/favourites/favouritesSlice';
import { attachNetworkAndFocusListeners } from '@/features/offline/networkListener';
import { RootNavigator } from '@/navigation/RootNavigator';
import { store } from '@/store';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fontAssets, ThemeProvider } from '@/theme';

// Keep the native splash (white logo on navy) visible until fonts and session are ready.
SplashScreen.preventAutoHideAsync().catch(() => {});

function AppContent() {
  const dispatch = useAppDispatch();
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  const restoring = useAppSelector(selectAuthStatus) === 'restoring';
  const ready = (fontsLoaded || !!fontError) && !restoring;

  // Reads the token from SecureStore and favourites from AsyncStorage before showing screens.
  useEffect(() => {
    dispatch(restoreSession());
    dispatch(hydrateFavourites());
  }, [dispatch]);

  // Connects NetInfo & AppState to Redux + RTK Query refetchOnReconnect / refetchOnFocus.
  useEffect(() => setupListeners(dispatch, attachNetworkAndFocusListeners), [dispatch]);

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  if (!ready) return null;

  return (
    <>
      <StatusBar style="auto" />
      <RootNavigator />
    </>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <ThemeProvider>
          <AppContent />
        </ThemeProvider>
      </SafeAreaProvider>
    </Provider>
  );
}
