/**
 * Design tokens for Atlasly.
 * Every colour, spacing value, font size and radius used in the app lives here,
 * so the whole UI stays consistent and easy to re-theme (e.g. dark mode).
 */

export const palette = {
  primary: '#2563EB',
  primaryDark: '#1D4ED8',
  accent: '#F59E0B',
  danger: '#DC2626',
  success: '#16A34A',
  warning: '#F97316',
  white: '#FFFFFF',
  black: '#000000',
  gray50: '#F8FAFC',
  gray100: '#F1F5F9',
  gray200: '#E2E8F0',
  gray400: '#94A3B8',
  gray500: '#64748B',
  gray700: '#334155',
  gray800: '#1E293B',
  gray900: '#0F172A',
} as const;

export type ThemeColors = {
  primary: string;
  onPrimary: string;
  accent: string;
  background: string;
  surface: string;
  border: string;
  text: string;
  textMuted: string;
  danger: string;
  success: string;
  offline: string;
};

export const lightColors: ThemeColors = {
  primary: palette.primary,
  onPrimary: palette.white,
  accent: palette.accent,
  background: palette.gray50,
  surface: palette.white,
  border: palette.gray200,
  text: palette.gray900,
  textMuted: palette.gray500,
  danger: palette.danger,
  success: palette.success,
  offline: palette.warning,
};

export const darkColors: ThemeColors = {
  primary: '#3B82F6',
  onPrimary: palette.white,
  accent: palette.accent,
  background: palette.gray900,
  surface: palette.gray800,
  border: palette.gray700,
  text: palette.gray50,
  textMuted: palette.gray400,
  danger: '#F87171',
  success: '#4ADE80',
  offline: palette.warning,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 6,
  md: 12,
  lg: 16,
  pill: 999,
} as const;

export const typography = {
  title: { fontSize: 24, fontWeight: '700' },
  heading: { fontSize: 18, fontWeight: '600' },
  body: { fontSize: 15, fontWeight: '400' },
  caption: { fontSize: 13, fontWeight: '400' },
  button: { fontSize: 16, fontWeight: '600' },
} as const;

/** Minimum touch target size (44pt iOS / 48dp Android). */
export const TOUCH_TARGET = 48;

export type Theme = {
  dark: boolean;
  colors: ThemeColors;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
};

export const lightTheme: Theme = { dark: false, colors: lightColors, spacing, radius, typography };
export const darkTheme: Theme = { dark: true, colors: darkColors, spacing, radius, typography };
