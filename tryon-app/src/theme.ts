/**
 * TryOn Theme - 2026 Premium Edition
 */

export const colors = {
  // Primary
  primary: '#3B82F6',
  primaryLight: 'rgba(59, 130, 246, 0.12)',
  primaryDark: '#2563EB',

  // Neutrals
  background: '#FAF9F7',
  surface: '#FFFFFF',
  textPrimary: '#1A1A1A',
  textSecondary: '#666666',
  textMuted: '#999999',

  // Semantic
  success: '#10B981',
  successLight: 'rgba(16, 185, 129, 0.12)',
  error: '#EF4444',
  errorLight: 'rgba(239, 68, 68, 0.12)',
  warning: '#F59E0B',

  // UI
  border: 'rgba(0, 0, 0, 0.06)',
  borderLight: 'rgba(255, 255, 255, 0.8)',
  shadow: '#000000',
  overlay: 'rgba(0, 0, 0, 0.5)',

  // Gradients (use with LinearGradient)
  gradientPrimary: ['#3B82F6', '#8B5CF6'],
  gradientSuccess: ['#10B981', '#34D399'],
};

export const spacing = {
  xs: 4,
  sm: 8,
  base: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const radius = {
  sm: 8,
  base: 12,
  md: 16,
  lg: 24,
  xl: 32,
  full: 9999,
};

export const typography = {
  h1: {
    fontSize: 42,
    fontWeight: '800' as const,
    lineHeight: 48,
    letterSpacing: -1.2,
  },
  h2: {
    fontSize: 28,
    fontWeight: '700' as const,
    lineHeight: 34,
    letterSpacing: -0.5,
  },
  h3: {
    fontSize: 22,
    fontWeight: '600' as const,
    lineHeight: 28,
  },
  body: {
    fontSize: 17,
    fontWeight: '400' as const,
    lineHeight: 24,
  },
  bodyBold: {
    fontSize: 17,
    fontWeight: '600' as const,
    lineHeight: 24,
  },
  caption: {
    fontSize: 13,
    fontWeight: '500' as const,
    lineHeight: 18,
  },
  label: {
    fontSize: 15,
    fontWeight: '600' as const,
    lineHeight: 20,
  },
};
