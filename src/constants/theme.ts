export const colors = {
  // Background
  background: {
    primary: '#0A1628',
    secondary: '#0F1F35',
    card: '#152238',
    elevated: '#1A2942',
  },

  // Text
  text: {
    primary: '#FFFFFF',
    secondary: '#94A3B8',
    muted: '#64748B',
    inverse: '#0A1628',
  },

  // Accent
  accent: {
    green: '#22C55E',
    red: '#EF4444',
    gold: '#F59E0B',
    blue: '#3B82F6',
    greenBg: 'rgba(34, 197, 94, 0.15)',
    redBg: 'rgba(239, 68, 68, 0.15)',
    goldBg: 'rgba(245, 158, 11, 0.15)',
    blueBg: 'rgba(59, 130, 246, 0.15)',
  },

  // Border
  border: {
    default: '#1E3A5F',
    light: '#2A4A6F',
    subtle: '#152238',
  },

  // Market colors
  market: {
    US: '#8B5CF6',
    KR: '#3B82F6',
    JP: '#EF4444',
    INDEX: '#10B981',
    ETF: '#14B8A6',
    COMMODITY: '#F59E0B',
    FX: '#06B6D4',
    SPECIAL: '#EC4899',
    SEMICONDUCTOR: '#8B5CF6',
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
};

export const fontSize = {
  xs: 11,
  sm: 13,
  base: 15,
  lg: 17,
  xl: 20,
  '2xl': 24,
  '3xl': 30,
  '4xl': 36,
};

export const fontWeight = {
  normal: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
};

// Typography - combined object for convenience
export const typography = {
  sizes: {
    xs: 11,
    sm: 13,
    md: 15,
    lg: 17,
    xl: 20,
    xxl: 24,
    xxxl: 30,
  },
  weights: fontWeight,
};

export const borderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
};

export const shadow = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
};

export const theme = {
  colors,
  spacing,
  fontSize,
  fontWeight,
  borderRadius,
  shadow,
};

export type Theme = typeof theme;
