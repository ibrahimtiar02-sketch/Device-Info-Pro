import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { Copy, FileText, RefreshCw } from 'lucide-react-native';
import { DeviceInfoProNative } from '@modules/device-info';
import { CircularGauge } from '@/components/CircularGauge';
import { InfoCard } from '@/components/InfoCard';
import { SectionScaffold } from '@/components/SectionScaffold';
import { useSettingsStore } from '@/features/settings/settingsStore';
import { useAppTheme } from '@/hooks/useAppTheme';
import { formatBytes } from '@/utils/formatters';

export function DashboardScreen() {
  const { theme, dict } = useAppTheme();
  const router = useRouter();
  const refreshIntervalMs = useSettingsStore((s) => s.refreshIntervalMs);
  const [copiedBanner, setCopiedBanner] = useState(false);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['dashboard-summary'],
    queryFn: () => DeviceInfoProNative.getDashboardSummary(),
    refetchInterval: refreshIntervalMs,
  });

  const handleCopySummary = async () => {
    if (!data) return;
    const summaryText = [
      `Device: ${data.manufacturer} ${data.model} (${data.deviceName})`,
      `Android: ${data.androidVersion} (API ${data.apiLevel})`,
      `CPU: ${data.cpuName ?? 'N/A'} (${data.cpuCores} cores)`,
      `GPU: ${data.gpuRenderer ?? 'N/A'}`,
      `RAM: ${formatBytes(data.ramUsedBytes)} / ${formatBytes(data.ramTotalBytes)} (${data.ramUsagePct.toFixed(1)}%)`,
      `Storage: ${formatBytes(data.storageUsedBytes)} / ${formatBytes(data.storageTotalBytes)} (${data.storageUsagePct.toFixed(1)}%)`,
      `Battery: ${data.batteryLevel ?? 'N/A'}% | ${data.isCharging ? 'Charging' : 'Discharging'} | ${data.batteryTemperatureC ?? 'N/A'}°C`,
      `Display: ${data.displayResolution} @ ${Math.round(data.refreshRateHz)}Hz`,
      `Sensors: ${data.sensorsCount} | Network: ${data.networkStatus}`,
    ].join('\n');
    await Clipboard.setStringAsync(summaryText);
    setCopiedBanner(true);
    setTimeout(() => setCopiedBanner(false), 2000);
  };

  const state = isLoading ? 'Loading' : isError ? 'Error' : data ? 'Success' : 'Empty';

  return (
    <SectionScaffold
      title={dict.tabs.dashboard}
      subtitle={data ? `${data.manufacturer} ${data.model} • Android ${data.androidVersion}` : undefined}
      state={state}
      errorMessage={error instanceof Error ? error.message : undefined}
      onRetry={() => void refetch()}
    >
      {data && (
        <>
          <View
            style={[
              styles.gaugesCard,
              { backgroundColor: theme.colors.surface, borderColor: theme.colors.cardBorder },
            ]}
          >
            <CircularGauge
              percentage={data.ramUsagePct}
              label={dict.tabs.ram}
              sublabel={`${formatBytes(data.ramUsedBytes, 1)} / ${formatBytes(data.ramTotalBytes, 1)}`}
            />
            <CircularGauge
              percentage={data.storageUsagePct}
              label={dict.tabs.storage}
              sublabel={`${formatBytes(data.storageUsedBytes, 1)} / ${formatBytes(data.storageTotalBytes, 1)}`}
              color={theme.colors.info}
            />
            <CircularGauge
              percentage={data.batteryLevel ?? 0}
              label={dict.tabs.battery}
              sublabel={data.isCharging ? dict.core.charging : dict.core.discharging}
              color={theme.colors.success}
            />
          </View>

          <View style={styles.actionsRow}>
            <TouchableOpacity
              onPress={() => void handleCopySummary()}
              style={[styles.actionBtn, { backgroundColor: theme.accent }]}
            >
              <Copy size={16} color="#FFFFFF" />
              <Text style={styles.actionText}>
                {copiedBanner ? dict.core.copied : dict.core.copySummary}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push('/(tabs)/reports' as never)}
              style={[
                styles.actionBtn,
                { backgroundColor: theme.colors.surface, borderColor: theme.colors.cardBorder, borderWidth: 1 },
              ]}
            >
              <FileText size={16} color={theme.colors.textPrimary} />
              <Text style={[styles.actionText, { color: theme.colors.textPrimary }]}>
                {dict.core.quickReport}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => void refetch()}
              style={[
                styles.iconOnlyBtn,
                { backgroundColor: theme.colors.surface, borderColor: theme.colors.cardBorder, borderWidth: 1 },
              ]}
            >
              <RefreshCw size={16} color={theme.colors.textPrimary} />
            </TouchableOpacity>
          </View>

          <InfoCard
            title={dict.core.overview}
            rows={[
              { label: 'Device Name', value: data.deviceName },
              { label: 'Manufacturer / Model', value: `${data.manufacturer} ${data.model}` },
              { label: 'Android', value: `${data.androidVersion} (API ${data.apiLevel})` },
              { label: 'Display', value: `${data.displayResolution} @ ${Math.round(data.refreshRateHz)} Hz` },
            ]}
          />

          <InfoCard
            title={dict.core.hardwareSummary}
            rows={[
              { label: 'CPU', value: `${data.cpuName ?? 'Unknown'} (${data.cpuCores} cores)` },
              { label: 'GPU', value: data.gpuRenderer ?? dict.availability.NotAvailable },
              { label: 'Sensors Count', value: data.sensorsCount, accent: true },
            ]}
          />

          <InfoCard
            title={dict.core.powerNetwork}
            rows={[
              {
                label: 'Battery',
                value: data.batteryLevel !== null ? `${data.batteryLevel}% (${data.isCharging ? dict.core.charging : dict.core.discharging})` : dict.availability.NotAvailable,
              },
              {
                label: 'Battery Temperature',
                value: data.batteryTemperatureC !== null ? `${data.batteryTemperatureC.toFixed(1)} °C` : dict.availability.NotAvailable,
              },
              {
                label: 'Charging Power',
                value: data.chargingPowerWatts !== null ? `${data.chargingPowerWatts.toFixed(2)} W` : dict.availability.MeasurementUnsupported,
                accent: data.chargingPowerWatts !== null,
              },
              { label: 'Network Status', value: data.networkStatus },
            ]}
          />
        </>
      )}
    </SectionScaffold>
  );
}

const styles = StyleSheet.create({
  gaugesCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  actionsRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
  },
  iconOnlyBtn: { padding: 12, borderRadius: 12 },
  actionText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
});
