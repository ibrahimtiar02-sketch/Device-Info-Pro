import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Activity } from 'lucide-react-native';
import { DeviceInfoProNative } from '@modules/device-info';
import { InfoCard } from '@/components/InfoCard';
import { SectionScaffold } from '@/components/SectionScaffold';
import { useAppTheme } from '@/hooks/useAppTheme';

export function NetworkScreen() {
  const { theme, dict, language } = useAppTheme();
  const [speedResult, setSpeedResult] = useState<{
    latencyMs: number;
    externalIp: string | null;
    reachable: boolean;
  } | null>(null);
  const [testing, setTesting] = useState(false);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['network-info'],
    queryFn: () => DeviceInfoProNative.getNetworkInfo(),
  });

  const handleRunInternetTest = async () => {
    setTesting(true);
    const start = Date.now();
    try {
      const resp = await fetch('https://api.ipify.org?format=json');
      const latencyMs = Date.now() - start;
      const json = (await resp.json()) as { ip?: string };
      setSpeedResult({
        latencyMs,
        externalIp: json.ip ?? null,
        reachable: resp.ok,
      });
    } catch {
      setSpeedResult({
        latencyMs: Date.now() - start,
        externalIp: null,
        reachable: false,
      });
    } finally {
      setTesting(false);
    }
  };

  const state = isLoading ? 'Loading' : isError ? 'Error' : data ? 'Success' : 'Empty';

  return (
    <SectionScaffold
      title={dict.tabs.network}
      subtitle={data ? `${data.connectionType} • ${data.internetAvailable ? 'Online' : 'Offline'}` : undefined}
      state={state}
      errorMessage={error instanceof Error ? error.message : undefined}
      onRetry={() => void refetch()}
    >
      {data && (
        <>
          <InfoCard
            title={dict.tabs.network}
            rows={[
              { label: 'Connection Type', value: data.connectionType, accent: true },
              { label: 'Wi-Fi Enabled', value: data.wifiEnabled ? dict.core.yes : dict.core.no },
              { label: 'Internet Validated', value: data.internetAvailable ? dict.core.yes : dict.core.no },
              { label: 'Local IPv4', value: data.localIp ?? dict.availability.NotAvailable },
              {
                label: 'Downstream Cap',
                value: data.downstreamBandwidthKbps ? `${data.downstreamBandwidthKbps} Kbps` : dict.availability.NotAvailable,
              },
              {
                label: 'Upstream Cap',
                value: data.upstreamBandwidthKbps ? `${data.upstreamBandwidthKbps} Kbps` : dict.availability.NotAvailable,
              },
              { label: 'Capabilities', value: data.capabilities.join(', ') || '—' },
            ]}
          />

          <View
            style={[
              styles.testCard,
              { backgroundColor: theme.colors.surface, borderColor: theme.colors.cardBorder },
            ]}
          >
            <TouchableOpacity
              disabled={testing}
              onPress={() => void handleRunInternetTest()}
              style={[styles.btn, { backgroundColor: theme.accent, opacity: testing ? 0.6 : 1 }]}
            >
              <Activity size={16} color="#FFFFFF" />
              <Text style={styles.btnText}>
                {testing
                  ? language === 'ar' ? 'جارٍ الفحص...' : 'Testing...'
                  : language === 'ar' ? 'اختبار الاتصال والـ External IP' : 'Run Internet & External IP Test'}
              </Text>
            </TouchableOpacity>
            {speedResult && (
              <InfoCard
                title={language === 'ar' ? 'نتيجة الفحص الخارجي' : 'External Reachability Result'}
                rows={[
                  { label: 'Reachable', value: speedResult.reachable ? dict.core.yes : dict.core.no, accent: true },
                  { label: 'Latency', value: `${speedResult.latencyMs} ms` },
                  { label: 'External IP', value: speedResult.externalIp ?? dict.availability.NotAvailable },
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
  testCard: { borderWidth: 1, borderRadius: 16, padding: 16, gap: 12 },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 10,
  },
  btnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
});
