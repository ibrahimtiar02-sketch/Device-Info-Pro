import React, { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { DeviceInfoProNative } from '@modules/device-info';
import { InfoCard } from '@/components/InfoCard';
import { SectionScaffold } from '@/components/SectionScaffold';
import { useSettingsStore } from '@/features/settings/settingsStore';
import { monitoringRepository } from '@/repositories/monitoringRepository';
import { formatBytes } from '@/utils/formatters';

export default function LiveMonitoringCenterScreen() {
  const refreshIntervalMs = useSettingsStore((s) => s.refreshIntervalMs);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['live-monitoring-center'],
    queryFn: () => DeviceInfoProNative.getDashboardSummary(),
    refetchInterval: refreshIntervalMs,
  });

  useEffect(() => {
    if (!data) return;
    void monitoringRepository.record('ram', data.ramUsagePct, '%');
    if (data.batteryTemperatureC !== null) {
      void monitoringRepository.record('temperature', data.batteryTemperatureC, 'C');
    }
  }, [data]);

  const state = isLoading ? 'Loading' : isError ? 'Error' : data ? 'Success' : 'Empty';

  return (
    <SectionScaffold
      title="Live Monitoring Center"
      subtitle={`Refresh Interval: ${refreshIntervalMs} ms`}
      state={state}
      errorMessage={error instanceof Error ? error.message : undefined}
      onRetry={() => void refetch()}
    >
      {data && (
        <InfoCard
          title="Real-Time Telemetry"
          rows={[
            { label: 'CPU', value: `${data.cpuName ?? 'Unknown'} (${data.cpuCores} cores)` },
            { label: 'RAM Usage', value: `${data.ramUsagePct.toFixed(1)}% (${formatBytes(data.ramUsedBytes)})`, accent: true },
            { label: 'Storage Usage', value: `${data.storageUsagePct.toFixed(1)}%` },
            { label: 'Battery Level', value: data.batteryLevel !== null ? `${data.batteryLevel}%` : '—' },
            { label: 'Charging Power', value: data.chargingPowerWatts !== null ? `${data.chargingPowerWatts.toFixed(2)} W` : 'N/A' },
            { label: 'Temperature', value: data.batteryTemperatureC !== null ? `${data.batteryTemperatureC.toFixed(1)} °C` : '—' },
            { label: 'Network', value: data.networkStatus },
          ]}
        />
      )}
    </SectionScaffold>
  );
}
