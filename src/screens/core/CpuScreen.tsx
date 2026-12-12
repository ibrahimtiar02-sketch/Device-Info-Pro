import React, { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { DeviceInfoProNative } from '@modules/device-info';
import { InfoCard } from '@/components/InfoCard';
import { MiniSparklineChart } from '@/components/MiniSparklineChart';
import { SectionScaffold } from '@/components/SectionScaffold';
import { useSettingsStore } from '@/features/settings/settingsStore';
import { useAppTheme } from '@/hooks/useAppTheme';
import { formatMhz } from '@/utils/formatters';

export function CpuScreen() {
  const { dict } = useAppTheme();
  const refreshIntervalMs = useSettingsStore((s) => s.refreshIntervalMs);
  const [freqHistory, setFreqHistory] = useState<number[]>([]);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['cpu-info'],
    queryFn: () => DeviceInfoProNative.getCpuInfo(),
    refetchInterval: refreshIntervalMs,
  });

  useEffect(() => {
    if (!data) return;
    const validCur = data.coreFrequencies
      .map((c) => c.currentMHz)
      .filter((v): v is number => v !== null);
    if (validCur.length > 0) {
      const avg = validCur.reduce((acc, v) => acc + v, 0) / validCur.length;
      setFreqHistory((prev) => [...prev.slice(-19), avg]);
    }
  }, [data]);

  const state = isLoading ? 'Loading' : isError ? 'Error' : data ? 'Success' : 'Empty';

  return (
    <SectionScaffold
      title={dict.tabs.cpu}
      subtitle={data ? `${data.processorName} • ${data.coreCount} Cores` : undefined}
      state={state}
      errorMessage={error instanceof Error ? error.message : undefined}
      onRetry={() => void refetch()}
    >
      {data && (
        <>
          <MiniSparklineChart
            title={dict.core.cpuLiveChart}
            values={freqHistory}
            unit=" MHz"
          />

          <InfoCard
            title={dict.core.cpuOverview}
            rows={[
              { label: 'Processor', value: data.processorName, accent: true },
              { label: 'Architecture', value: data.architecture },
              { label: 'Core Count', value: data.coreCount },
              { label: 'Supported ABIs', value: data.supportedAbis.join(', ') },
              { label: 'Min Frequency', value: formatMhz(data.minFrequencyMHz) },
              { label: 'Max Frequency', value: formatMhz(data.maxFrequencyMHz) },
            ]}
            footerNote={data.perCoreUsageReason ?? undefined}
          />

          <InfoCard
            title={dict.core.cpuFrequencies}
            rows={data.coreFrequencies.map((core) => ({
              label: `Core ${core.coreIndex}`,
              value: `${formatMhz(core.currentMHz)} (${formatMhz(core.minMHz)} – ${formatMhz(core.maxMHz)})`,
            }))}
          />

          {data.capabilities.length > 0 && (
            <InfoCard
              title={dict.core.cpuCapabilities}
              rows={[{ label: 'Instruction Sets / Flags', value: data.capabilities.join(', ') }]}
            />
          )}
        </>
      )}
    </SectionScaffold>
  );
}
