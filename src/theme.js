/**
 * Module: src/theme.js
 *
 * Defines application-wide colours, spacing and radii for non-courtroom screens.
 * Shared tokens prevent visual drift and keep responsive spacing decisions consistent.
 */
export const colors = {
  background: '#090B10',
  surface: '#121620',
  surfaceRaised: '#1A2030',
  border: '#2B3447',
  text: '#F7F2E8',
  textMuted: '#A8B0C0',
  ink: '#17130D',
  accent: '#F0B84B',
  accentSoft: '#3C2D15',
  danger: '#F17872',
  success: '#63D4A7',
  info: '#7AA8FF',
  white: '#FFFFFF',
  black: '#000000',
};

export const spacing = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const radii = {
  sm: 10,
  md: 16,
  lg: 24,
  pill: 999,
};

export const shadows = {
  card: {
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.24,
    shadowRadius: 18,
    elevation: 8,
  },
};
