import { getDatabase } from '@/database/client';
import { AppLanguage, ThemeMode } from '@/types/common';

export interface PersistedSettings {
  language: AppLanguage;
  themeMode: ThemeMode;
  accentColor: string;
  refreshIntervalMs: number;
  retentionDays: number;
  alertsEnabled: boolean;
  highTempThresholdC: number;
  lowBatteryThresholdPct: number;
}

export const DEFAULT_SETTINGS: PersistedSettings = {
  language: 'ar',
  themeMode: 'system',
  accentColor: '#00B4D8',
  refreshIntervalMs: 2000,
  retentionDays: 30,
  alertsEnabled: true,
  highTempThresholdC: 42,
  lowBatteryThresholdPct: 15,
};

export const settingsRepository = {
  async loadAll(): Promise<PersistedSettings> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<{ key: string; value: string }>(
      'SELECT key, value FROM UserSettings'
    );

    const merged: PersistedSettings = { ...DEFAULT_SETTINGS };
    for (const row of rows) {
      try {
        const parsed = JSON.parse(row.value);
        if (row.key in merged) {
          (merged as unknown as Record<string, unknown>)[row.key] = parsed;
        }
      } catch {
        // Ignore malformed setting entry safely
      }
    }
    return merged;
  },

  async saveKey<K extends keyof PersistedSettings>(key: K, value: PersistedSettings[K]): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `INSERT INTO UserSettings (key, value, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
      [key, JSON.stringify(value), Date.now()]
    );
  },
};
