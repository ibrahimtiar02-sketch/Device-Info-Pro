import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Play } from 'lucide-react-native';
import { DeviceInfoProNative, StorageBenchmarkResult } from '@modules/device-info';
import { CircularGauge } from '@/components/CircularGauge';
import { InfoCard } from '@/components/InfoCard';
import { SectionScaffold } from '@/components/SectionScaffold';
import { useAppTheme } from '@/hooks/useAppTheme';
import { formatBytes } from '@/utils/formatters';

export function StorageScreen() {
  const { theme, dict } = useAppTheme();
  const [benchResult, setBenchResult] = useState<StorageBenchmarkResult | null>(null);
  const [runningBench, setRunningBench] = useState(false);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['storage-info'],
    queryFn: () => DeviceInfoProNative.getStorageInfo(),
  });

  const handleRunBenchmark = async () => {
    setRunningBench(true);
    try {
      const res = await DeviceInfoProNative.runSafeStorageBenchmark();
      setBenchResult(res);
    } finally {
      setRunningBench(false);
    }
  };

  const state = isLoading ? 'Loading' : isError ? 'Error' : data ? 'Success' : 'Empty';

  return (
    <SectionScaffold
      title={dict.tabs.storage}
      subtitle={data ? `${formatBytes(data.freeBytes)} Free of ${formatBytes(data.totalBytes)}` : undefined}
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
              label={dict.core.storageOverview}
              sublabel={`${formatBytes(data.usedBytes, 1)} / ${formatBytes(data.totalBytes, 1)}`}
              color={theme.colors.info}
            />
          </View>

          <InfoCard
            title={dict.core.storageOverview}
            rows={[
              { label: 'Total Storage', value: formatBytes(data.totalBytes), accent: true },
              { label: 'Used Storage', value: formatBytes(data.usedBytes) },
              { label: 'Free Storage', value: formatBytes(data.freeBytes) },
              { label: 'Usage Percentage', value: `${data.usagePercentage.toFixed(1)}%` },
              { label: 'App Storage (Data + Cache)', value: formatBytes(data.appStorageBytes) },
            ]}
          />

          {data.volumes.length > 0 && (
            <InfoCard
              title={dict.core.storageVolumes}
              rows={data.volumes.map((v) => ({
                label: `${v.description} (${v.isRemovable ? 'Removable' : 'Internal'})`,
                value: v.totalBytes
                  ? `${formatBytes(v.freeBytes)} free / ${formatBytes(v.totalBytes)}`
                  : v.state,
              }))}
            />
          )}

          <View
            style={[
              styles.benchCard,
              { backgroundColor: theme.colors.surface, borderColor: theme.colors.cardBorder },
            ]}
          >
            <Text style={[styles.benchTitle, { color: theme.accent }]}>
              {dict.core.storageBenchmark}
            </Text>
            <TouchableOpacity
              disabled={runningBench}
              onPress={() => void handleRunBenchmark()}
              style={[styles.benchBtn, { backgroundColor: theme.accent, opacity: runningBench ? 0.6 : 1 }]}
            >
              <Play size={16} color="#FFFFFF" />
              <Text style={styles.benchBtnText}>
                {runningBench ? dict.core.runningBenchmark : dict.core.runBenchmark}
              </Text>
            </TouchableOpacity>

            {benchResult && benchResult.status === 'Available' && (
              <InfoCard
                title="Result"
                rows={[
                  {
                    label: dict.core.writeSpeed,
                    value: `${benchResult.writeSpeedMbPerSec?.toFixed(1)} MB/s`,
                    accent: true,
                  },
                  {
                    label: dict.core.readSpeed,
                    value: `${benchResult.readSpeedMbPerSec?.toFixed(1)} MB/s`,
                    accent: true,
                  },
                ]}
              />
            )}
          </View>
        </>
      )}
    </SectionScaffold>
  );
}

const styles = StyleSheet.create({
  gaugeCard: { borderWidth: 1, borderRadius: 16, padding: 20, alignItems: 'center' },
  benchCard: { borderWidth: 1, borderRadius: 16, padding: 16, gap: 12 },
  benchTitle: { fontSize: 15, fontWeight: '700' },
  benchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 10,
  },
  benchBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
});
