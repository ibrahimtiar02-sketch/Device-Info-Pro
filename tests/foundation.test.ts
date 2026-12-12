import { MAIN_TABS } from '../src/navigation/tabsConfig';
import { MIGRATION_V1_SQL } from '../src/database/schema';
import { buildTheme, resolveThemeMode } from '../src/theme/theme';
import { getDictionary } from '../src/localization/i18n';

describe('Phase 1 Foundation Verification', () => {
  it('defines exactly 20 unique main tabs', () => {
    expect(MAIN_TABS).toHaveLength(20);
    const ids = new Set(MAIN_TABS.map((t) => t.id));
    expect(ids.size).toBe(20);
  });

  it('includes all 9 required SQLite tables in schema migration', () => {
    const requiredTables = [
      'DeviceSnapshots',
      'DiagnosticTests',
      'TestResults',
      'ChargingSessions',
      'ChargingMeasurements',
      'Reports',
      'Favorites',
      'UserSettings',
      'MonitoringHistory',
    ];
    for (const table of requiredTables) {
      expect(MIGRATION_V1_SQL).toContain(`CREATE TABLE IF NOT EXISTS ${table}`);
    }
  });

  it('resolves theme modes and builds valid color tokens', () => {
    expect(resolveThemeMode('system', 'dark')).toBe('dark');
    expect(resolveThemeMode('light', 'dark')).toBe('light');
    const darkTheme = buildTheme('dark', '#00B4D8');
    expect(darkTheme.mode).toBe('dark');
    expect(darkTheme.accent).toBe('#00B4D8');
  });

  it('provides localized titles for all 20 tabs in both Arabic and English', () => {
    const ar = getDictionary('ar');
    const en = getDictionary('en');
    for (const tab of MAIN_TABS) {
      expect(ar.tabs[tab.id]).toBeTruthy();
      expect(en.tabs[tab.id]).toBeTruthy();
    }
  });
});
