import { ThemeMode } from '@/types/common';

export const ACCENT_COLORS = [
  { id: 'cyan', name: 'Electric Cyan', hex: '#00B4D8' },
  { id: 'indigo', name: 'Deep Indigo', hex: '#4F46E5' },
  { id: 'emerald', name: 'Emerald Tech', hex: '#10B981' },
  { id: 'amber', name: 'Amber Pulse', hex: '#F59E0B' },
  { id: 'rose', name: 'Crimson Pro', hex: '#E11D48' },
] as const;

export interface AppTheme {
  mode: 'light' | 'dark';
  accent: string;
  colors: {
    background: string;
    surface: string;
    surfaceElevated: string;
    cardBorder: string;
    textPrimary: string;
    textSecondary: string;
    textMuted: string;
    success: string;
    warning: string;
    error: string;
    info: string;
    accentSoft: string;
  };
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
  radius: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
}

export function buildTheme(resolvedMode: 'light' | 'dark', accentHex: string): AppTheme {
  const isDark = resolvedMode === 'dark';
  return {
    mode: resolvedMode,
    accent: accentHex,
    colors: {
      background: isDark ? '#070B14' : '#F4F7FB',
      surface: isDark ? '#0F172A' : '#FFFFFF',
      surfaceElevated: isDark ? '#162033' : '#F8FAFC',
      cardBorder: isDark ? '#1E293B' : '#E2E8F0',
      textPrimary: isDark ? '#F8FAFC' : '#0F172A',
      textSecondary: isDark ? '#CBD5E1' : '#475569',
      textMuted: isDark ? '#64748B' : '#94A3B8',
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444',
      info: '#3B82F6',
      accentSoft: `${accentHex}22`,
    },
    spacing: { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 },
    radius: { sm: 8, md: 12, lg: 16, xl: 24 },
  };
}

export function resolveThemeMode(mode: ThemeMode, systemScheme: 'light' | 'dark' | null | undefined): 'light' | 'dark' {
  if (mode === 'system') {
    return systemScheme === 'dark' ? 'dark' : 'light';
  }
  return mode;
}
