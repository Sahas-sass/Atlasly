import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';

import { darkTheme, lightTheme, type Theme } from './tokens';

const ThemeContext = createContext<Theme>(lightTheme);

type Props = {
  children: React.ReactNode;
  /** Optional override; later this will come from the persisted settings slice. */
  mode?: 'light' | 'dark' | 'system';
};

export function ThemeProvider({ children, mode = 'system' }: Props) {
  const systemScheme = useColorScheme();
  const theme = useMemo(() => {
    const isDark = mode === 'system' ? systemScheme === 'dark' : mode === 'dark';
    return isDark ? darkTheme : lightTheme;
  }, [mode, systemScheme]);

  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
