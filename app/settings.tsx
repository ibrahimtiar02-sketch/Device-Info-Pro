import React from 'react';
import { ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSettingsStore } from '@/features/settings/settingsStore';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ACCENT_COLORS } from '@/theme/theme';
import { AppLanguage, ThemeMode } from '@/types/common';

export default function SettingsScreen() {
  const { theme, dict } = useAppTheme();
  const router = useRouter();
  const {
    language,
    themeMode,
    accentColor,
    refreshIntervalMs,
    retentionDays,
    alertsEnabled,
    setLanguage,
    setThemeMode,
    setAccentColor,
    setRefreshIntervalMs,
    setRetentionDays,
    setAlertsEnabled,
  } = useSettingsStore();

  const renderChip = (label: string, selected: boolean, onPress: () => void) => (
    <TouchableOpacity
      key={label}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? theme.colors.accentSoft : theme.colors.surfaceElevated,
          borderColor: selected ? theme.accent : theme.colors.cardBorder,
        },
      ]}
    >
      <Text style={{ color: selected ? theme.accent : theme.colors.textPrimary, fontWeight: '600' }}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.content}
    >
      <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.cardBorder }]}>
        <Text style={[styles.label, { color: theme.colors.textPrimary }]}>{dict.settings.language}</Text>
        <View style={styles.row}>
          {renderChip(dict.settings.arabic, language === 'ar', () => void setLanguage('ar' as AppLanguage))}
          {renderChip(dict.settings.english, language === 'en', () => void setLanguage('en' as AppLanguage))}
        </View>
        <Text style={[styles.hint, { color: theme.colors.textMuted }]}>{dict.settings.restartHint}</Text>
      </View>

      <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.cardBorder }]}>
        <Text style={[styles.label, { color: theme.colors.textPrimary }]}>{dict.settings.theme}</Text>
        <View style={styles.row}>
          {renderChip(dict.settings.themeLight, themeMode === 'light', () => void setThemeMode('light' as ThemeMode))}
          {renderChip(dict.settings.themeDark, themeMode === 'dark', () => void setThemeMode('dark' as ThemeMode))}
          {renderChip(dict.settings.themeSystem, themeMode === 'system', () => void setThemeMode('system' as ThemeMode))}
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.cardBorder }]}>
        <Text style={[styles.label, { color: theme.colors.textPrimary }]}>{dict.settings.accentColor}</Text>
        <View style={styles.row}>
          {ACCENT_COLORS.map((c) => (
            <TouchableOpacity
              key={c.id}
              accessibilityLabel={c.name}
              onPress={() => void setAccentColor(c.hex)}
              style={[
                styles.swatch,
                {
                  backgroundColor: c.hex,
                  borderWidth: accentColor === c.hex ? 3 : 0,
                  borderColor: theme.colors.textPrimary,
                },
              ]}
            />
          ))}
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.cardBorder }]}>
        <Text style={[styles.label, { color: theme.colors.textPrimary }]}>{dict.settings.refreshInterval}</Text>
        <View style={styles.row}>
          {[1000, 2000, 5000, 10000].map((ms) =>
            renderChip(`${ms / 1000}s`, refreshIntervalMs === ms, () => void setRefreshIntervalMs(ms))
          )}
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.cardBorder }]}>
        <Text style={[styles.label, { color: theme.colors.textPrimary }]}>{dict.settings.retentionDays}</Text>
        <View style={styles.row}>
          {[7, 30, 90].map((days) =>
            renderChip(`${days}d`, retentionDays === days, () => void setRetentionDays(days))
          )}
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.cardBorder }]}>
        <View style={styles.switchRow}>
          <Text style={[styles.label, { color: theme.colors.textPrimary }]}>{dict.settings.alerts}</Text>
          <Switch
            value={alertsEnabled}
            onValueChange={(val) => void setAlertsEnabled(val)}
            trackColor={{ true: theme.accent }}
          />
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.cardBorder }]}>
        <TouchableOpacity onPress={() => router.push('/permissions' as never)} style={styles.linkRow}>
          <Text style={{ color: theme.colors.textPrimary, fontWeight: '600' }}>{dict.menu.permissions}</Text>
          <Text style={{ color: theme.accent }}>→</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.push('/privacy' as never)} style={styles.linkRow}>
          <Text style={{ color: theme.colors.textPrimary, fontWeight: '600' }}>{dict.menu.privacy}</Text>
          <Text style={{ color: theme.accent }}>→</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.push('/about' as never)} style={styles.linkRow}>
          <Text style={{ color: theme.colors.textPrimary, fontWeight: '600' }}>{dict.menu.about}</Text>
          <Text style={{ color: theme.accent }}>→</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 16, gap: 14, paddingBottom: 32 },
  card: { borderWidth: 1, borderRadius: 16, padding: 16, gap: 10 },
  label: { fontSize: 15, fontWeight: '700' },
  hint: { fontSize: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, borderWidth: 1 },
  swatch: { width: 32, height: 32, borderRadius: 16 },
  linkRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
});
