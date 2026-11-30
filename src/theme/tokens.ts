/**
 * Design tokens for Atlasly.
 * Every colour, spacing value, font style and radius used in the app lives here,
 * so the whole UI stays consistent and easy to re-theme (light / dark).
 *
 * Visual direction: deep navy + warm sand-gold on a soft cream background,
 * serif display headings, large photo cards with rounded corners.
 */
import { fonts } from './fonts';

export const palette = {
  navy900: '#0B1426',
  navy800: '#0F1B33',
  navy700: '#16244A',
  navy600: '#22335F',
  gold500: '#C9965B',
  gold400: '#D6AA72',
  gold300: '#E4C495',
  cream50: '#FBF8F4',
  cream100: '#F5F0E9',
  cream200: '#ECE4D8',
  white: '#FFFFFF',
  gray400: '#9AA0AD',
  gray500: '#7A8190',
  red500: '#D64545',
  green500: '#2E9E6B',
  orange500: '#E07B39',
} as const;

export type ThemeColors = {
  primary: string;
  onPrimary: string;
  accent: string;
  onAccent: string;
  background: string;
  surface: string;
  surfaceMuted: string;
  border: string;
  text: string;
  textMuted: string;
  textOnImage: string;
  danger: string;
  success: string;
  offline: string;
  star: string;
};

export const lightColors: ThemeColors = {
  primary: palette.navy800,
  onPrimary: palette.white,
  accent: palette.gold500,
  onAccent: palette.navy900,
  background: palette.cream100,
  surface: palette.white,
  surfaceMuted: palette.cream200,
  border: palette.cream200,
  text: palette.navy900,
  textMuted: palette.gray500,
  textOnImage: palette.white,
  danger: palette.red500,
  success: palette.green500,
  offline: palette.orange500,
  star: '#F2B84B',
};

export const darkColors: ThemeColors = {
  primary: palette.gold400,
  onPrimary: palette.navy900,
  accent: palette.gold400,
  onAccent: palette.navy900,
  background: palette.navy900,
  surface: palette.navy800,
  surfaceMuted: palette.navy700,
  border: palette.navy600,
  text: palette.cream50,
  textMuted: palette.gray400,
  textOnImage: palette.white,
  danger: '#F07A7A',
  success: '#5CCB98',
  offline: palette.orange500,
  star: '#F2B84B',
};

/** Gradient stops (expo-linear-gradient). */
export const gradients = {
  gold: [palette.gold300, palette.gold500] as const,
  imageFade: ['transparent', 'rgba(11,20,38,0.85)'] as const,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  sm: 8,
  md: 14,
  lg: 22,
  xl: 28,
  pill: 999,
} as const;

export const typography = {
  hero: { fontFamily: fonts.display, fontSize: 36, lineHeight: 42 },
  title: { fontFamily: fonts.display, fontSize: 28, lineHeight: 34 },
  heading: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 24 },
  subheading: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 20 },
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22 },
  caption: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 16 },
  button: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 20 },
} as const;

export const shadows = {
  card: {
    shadowColor: palette.navy900,
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
} as const;

/** Minimum touch target size (44pt iOS / 48dp Android). */
export const TOUCH_TARGET = 48;

export type Theme = {
  dark: boolean;
  colors: ThemeColors;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  shadows: typeof shadows;
};

const base = { spacing, radius, typography, shadows };
export const lightTheme: Theme = { dark: false, colors: lightColors, ...base };
export const darkTheme: Theme = { dark: true, colors: darkColors, ...base };
