import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { DeviceInfoProNative, InstalledAppNative } from '@modules/device-info';
import { InfoCard } from '@/components/InfoCard';
import { SectionScaffold } from '@/components/SectionScaffold';
import { useAppTheme } from '@/hooks/useAppTheme';
import { formatBytes } from '@/utils/formatters';

type AppFilter = 'all' | 'user' | 'system';
type AppSort = 'name' | 'size' | 'installed';

export function AppsScreen() {
  const { theme, dict, language } = useAppTheme();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<AppFilter>('all');
  const [sortBy, setSortBy] = useState<AppSort>('name');
  const [selectedPkg, setSelectedPkg] = useState<string | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['installed-apps'],
    queryFn: () => DeviceInfoProNative.getInstalledApps(),
  });

  const filteredApps = useMemo(() => {
    if (!data) return [];
    const q = query.trim().toLowerCase();
    const list = data.apps.filter((app) => {
      if (filter === 'user' && app.isSystemApp) return false;
      if (filter === 'system' && !app.isSystemApp) return false;
      if (q && !app.name.toLowerCase().includes(q) && !app.packageName.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'size') return (b.apkSizeBytes ?? 0) - (a.apkSizeBytes ?? 0);
      if (sortBy === 'installed') return b.firstInstallTime - a.firstInstallTime;
      return a.name.localeCompare(b.name);
    });
  }, [data, query, filter, sortBy]);

  const selectedApp: InstalledAppNative | undefined = filteredApps.find(
    (a) => a.packageName === selectedPkg
  );

  const state = isLoading ? 'Loading' : isError ? 'Error' : data ? 'Success' : 'Empty';

  return (
    <SectionScaffold
      title={dict.tabs.apps}
      subtitle={data ? `${filteredApps.length} / ${data.totalVisible} Visible Apps` : undefined}
      state={state}
      errorMessage={error instanceof Error ? error.message : undefined}
      onRetry={() => void refetch()}
    >
      {data && (
        <>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={language === 'ar' ? 'ابحث باسم التطبيق أو الحزمة...' : 'Search app name or package...'}
            placeholderTextColor={theme.colors.textMuted}
            style={[
              styles.searchInput,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.cardBorder,
                color: theme.colors.textPrimary,
              },
            ]}
          />

          <View style={styles.chipRow}>
            {(['all', 'user', 'system'] as AppFilter[]).map((f) => (
              <TouchableOpacity
                key={f}
                onPress={() => setFilter(f)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: filter === f ? theme.colors.accentSoft : theme.colors.surface,
                    borderColor: filter === f ? theme.accent : theme.colors.cardBorder,
                  },
                ]}
              >
                <Text style={{ color: filter === f ? theme.accent : theme.colors.textSecondary, fontSize: 12, fontWeight: '600' }}>
                  {f.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
            {(['name', 'size', 'installed'] as AppSort[]).map((s) => (
              <TouchableOpacity
                key={s}
                onPress={() => setSortBy(s)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: sortBy === s ? theme.colors.accentSoft : theme.colors.surface,
                    borderColor: sortBy === s ? theme.accent : theme.colors.cardBorder,
                  },
                ]}
              >
                <Text style={{ color: sortBy === s ? theme.accent : theme.colors.textSecondary, fontSize: 12, fontWeight: '600' }}>
                  {`Sort: ${s}`}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {data.packageVisibilityNote && (
            <Text style={[styles.note, { color: theme.colors.textMuted }]}>
              {data.packageVisibilityNote}
            </Text>
          )}

          {selectedApp && (
            <InfoCard
              title={`${selectedApp.name} — Details`}
              rows={[
                { label: 'Package Name', value: selectedApp.packageName, accent: true },
                { label: 'Version', value: `${selectedApp.versionName} (${selectedApp.versionCode})` },
                { label: 'Type', value: selectedApp.isSystemApp ? 'System App' : 'User App' },
                { label: 'APK Size', value: formatBytes(selectedApp.apkSizeBytes) },
                { label: 'Installed', value: new Date(selectedApp.firstInstallTime).toLocaleDateString() },
                { label: 'Permissions Count', value: selectedApp.permissionsCount },
                { label: 'Permissions (Sample)', value: selectedApp.permissions.slice(0, 8).join('\n') || 'None' },
              ]}
            />
          )}

          {filteredApps.slice(0, 60).map((app) => (
            <TouchableOpacity
              key={app.packageName}
              onPress={() => setSelectedPkg(selectedPkg === app.packageName ? null : app.packageName)}
              style={[
                styles.appRow,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: selectedPkg === app.packageName ? theme.accent : theme.colors.cardBorder,
                },
              ]}
            >
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[styles.appName, { color: theme.colors.textPrimary }]}>{app.name}</Text>
                <Text style={[styles.appPkg, { color: theme.colors.textMuted }]}>{app.packageName}</Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 2 }}>
                <Text style={{ color: theme.accent, fontSize: 12, fontWeight: '700' }}>
                  {`v${app.versionName}`}
                </Text>
                <Text style={{ color: theme.colors.textSecondary, fontSize: 11 }}>
                  {formatBytes(app.apkSizeBytes, 1)}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </>
      )}
    </SectionScaffold>
  );
}

const styles = StyleSheet.create({
  searchInput: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6 },
  note: { fontSize: 11 },
  appRow: { borderWidth: 1, borderRadius: 12, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 10 },
  appName: { fontSize: 14, fontWeight: '700' },
  appPkg: { fontSize: 11 },
});
