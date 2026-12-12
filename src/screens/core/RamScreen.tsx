import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { DeviceInfoProNative } from '@modules/device-info';
import { CircularGauge } from '@/components/CircularGauge';
import { InfoCard } from '@/components/InfoCard';
import { MiniSparklineChart } from '@/components/MiniSparklineChart';
import { SectionScaffold } from '@/components/SectionScaffold';
import { useSettingsStore } from '@/features/settings/settingsStore';
import { useAppTheme } from '@/hooks/useAppTheme';
import { formatBytes } from '@/utils/formatters';

export function RamScreen() {
  const { theme, dict } = useAppTheme();
  const refreshIntervalMs = useSettingsStore((s) => s.refreshIntervalMs);
  const [usageHistory, setUsageHistory] = useState<number[]>([]);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['ram-info'],
    queryFn: () => DeviceInfoProNative.getRamInfo(),
    refetchInterval: refreshIntervalMs,
  });

  useEffect(() => {
    if (data) {
      setUsageHistory((prev) => [...prev.slice(-24), data.usagePercentage]);
    }
  }, [data]);

  const state = isLoading ? 'Loading' : isError ? 'Error' : data ? 'Success' : 'Empty';

  return (
    <SectionScaffold
      title={dict.tabs.ram}
      subtitle={data ? `${formatBytes(data.usedBytes)} / ${formatBytes(data.totalBytes)}` : undefined}
      state={state}
      errorMessage={error instanceof Error ? error.message : undefined}
      onRetry={() => void refetch()}
    >
      {data && (
        <>
          <View
            style={[
              styles.gaugeCard,
              { backgroundColor: theme.colors.surface, borderColor: theme.colors.cardBorder },
            ]}
          >
            <CircularGauge
              percentage={data.usagePercentage}
              size={120}
              label={dict.core.ramOverview}
              sublabel={`${formatBytes(data.availableBytes, 1)} Free`}
            />
          </View>

          <MiniSparklineChart title={dict.core.ramLiveChart} values={usageHistory} unit="%" />

          <InfoCard
            title={dict.core.ramOverview}
            rows={[
              { label: 'Total RAM', value: formatBytes(data.totalBytes), accent: true },
              { label: 'Used RAM', value: formatBytes(data.usedBytes) },
              { label: 'Available RAM', value: formatBytes(data.availableBytes) },
              { label: 'Usage Percentage', value: `${data.usagePercentage.toFixed(1)}%` },
              {
                label: dict.core.lowMemoryWarning,
                value: data.lowMemory ? dict.core.yes : dict.core.normal,
              },
              { label: 'Low Memory Threshold', value: formatBytes(data.thresholdBytes) },
            ]}
          />
        </>
      )}
    </SectionScaffold>
  );
}

const styles = StyleSheet.create({
  gaugeCard: { borderWidth: 1, borderRadius: 16, padding: 20, alignItems: 'center' },
});
