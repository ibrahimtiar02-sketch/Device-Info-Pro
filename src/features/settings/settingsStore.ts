import { create } from 'zustand';
import { applyRtlDirection } from '@/localization/i18n';
import {
  DEFAULT_SETTINGS,
  PersistedSettings,
  settingsRepository,
} from '@/repositories/settingsRepository';
import { AppLanguage, ThemeMode } from '@/types/common';

interface SettingsState extends PersistedSettings {
  isHydrated: boolean;
  hydrate: () => Promise<void>;
  setLanguage: (lang: AppLanguage) => Promise<void>;
  setThemeMode: (mode: ThemeMode) => Promise<void>;
  setAccentColor: (hex: string) => Promise<void>;
  setRefreshIntervalMs: (ms: number) => Promise<void>;
  setAlertsEnabled: (enabled: boolean) => Promise<void>;
  setRetentionDays: (days: number) => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  ...DEFAULT_SETTINGS,
  isHydrated: false,

  hydrate: async () => {
    const loaded = await settingsRepository.loadAll();
    applyRtlDirection(loaded.language);
    set({ ...loaded, isHydrated: true });
  },

  setLanguage: async (language) => {
    applyRtlDirection(language);
    set({ language });
    await settingsRepository.saveKey('language', language);
  },

  setThemeMode: async (themeMode) => {
    set({ themeMode });
    await settingsRepository.saveKey('themeMode', themeMode);
  },

  setAccentColor: async (accentColor) => {
    set({ accentColor });
    await settingsRepository.saveKey('accentColor', accentColor);
  },

  setRefreshIntervalMs: async (refreshIntervalMs) => {
    const clamped = Math.max(500, Math.min(30000, refreshIntervalMs));
    set({ refreshIntervalMs: clamped });
    await settingsRepository.saveKey('refreshIntervalMs', clamped);
  },

  setAlertsEnabled: async (alertsEnabled) => {
    set({ alertsEnabled });
    await settingsRepository.saveKey('alertsEnabled', alertsEnabled);
  },

  setRetentionDays: async (retentionDays) => {
    const clamped = Math.max(1, Math.min(365, retentionDays));
    set({ retentionDays: clamped });
    await settingsRepository.saveKey('retentionDays', clamped);
  },
}));
