import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle } from 'lucide-react-native';
import { DeviceInfoProNative } from '@modules/device-info';
import { CircularGauge } from '@/components/CircularGauge';
import { InfoCard } from '@/components/InfoCard';
import { MiniSparklineChart } from '@/components/MiniSparklineChart';
import { SectionScaffold } from '@/components/SectionScaffold';
import { useSettingsStore } from '@/features/settings/settingsStore';
import { useAppTheme } from '@/hooks/useAppTheme';
import { chargingRepository, ChargingSessionRecord } from '@/repositories/chargingRepository';
import { formatUptime } from '@/utils/formatters';

export function BatteryScreen() {
  const { theme, dict, language } = useAppTheme();
  const refreshIntervalMs = useSettingsStore((s) => s.refreshIntervalMs);
  const alertsEnabled = useSettingsStore((s) => s.alertsEnabled);
  const highTempThresholdC = useSettingsStore((s) => s.highTempThresholdC);

  const [powerHistory, setPowerHistory] = useState<number[]>([]);
  const [tempHistory, setTempHistory] = useState<number[]>([]);
  const [sessions, setSessions] = useState<ChargingSessionRecord[]>([]);
  const activeSessionIdRef = useRef<number | null>(null);
  const sessionStartRef = useRef<number | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['battery-info'],
    queryFn: () => DeviceInfoProNative.getBatteryInfo(),
    refetchInterval: refreshIntervalMs,
  });

  useEffect(() => {
    void chargingRepository.listRecentSessions(5).then(setSessions);
  }, []);

  useEffect(() => {
    if (!data) return;

    if (data.powerWatts !== null) {
      setPowerHistory((prev) => [...prev.slice(-24), data.powerWatts!]);
    }
    if (data.temperatureC !== null) {
      setTempHistory((prev) => [...prev.slice(-24), data.temperatureC!]);
    }

    async function syncSession() {
      if (!data) return;
      if (data.isCharging && activeSessionIdRef.current === null && data.levelPct !== null) {
        const sid = await chargingRepository.startSession(data.chargingSource, data.levelPct);
        activeSessionIdRef.current = sid;
        sessionStartRef.current = Date.now();
      }
      if (data.isCharging && activeSessionIdRef.current !== null && data.levelPct !== null) {
        await chargingRepository.recordMeasurement({
          sessionId: activeSessionIdRef.current,
          voltageVolts: data.voltageVolts,
          currentAmps: data.currentAmps,
          powerWatts: data.powerWatts,
          temperatureC: data.temperatureC,
          batteryLevel: data.levelPct,
        });
      }
      if (!data.isCharging && activeSessionIdRef.current !== null && data.levelPct !== null) {
        const validPowers = powerHistory.filter((p) => p > 0);
        await chargingRepository.updateSessionStats(activeSessionIdRef.current, {
          maxPowerWatts: validPowers.length ? Math.max(...validPowers) : null,
          minPowerWatts: validPowers.length ? Math.min(...validPowers) : null,
          avgPowerWatts: validPowers.length
            ? validPowers.reduce((a, b) => a + b, 0) / validPowers.length
            : null,
          endLevel: data.levelPct,
        });
        activeSessionIdRef.current = null;
        sessionStartRef.current = null;
        const updated = await chargingRepository.listRecentSessions(5);
        setSessions(updated);
      }
    }
    void syncSession();
  }, [data, powerHistory]);

  const maxPower = powerHistory.length ? Math.max(...powerHistory) : null;
  const minPower = powerHistory.length ? Math.min(...powerHistory) : null;
  const avgPower = powerHistory.length
    ? powerHistory.reduce((a, b) => a + b, 0) / powerHistory.length
    : null;
  const sessionDurationMs = sessionStartRef.current ? Date.now() - sessionStartRef.current : 0;
  const highTempWarning =
    alertsEnabled && data?.temperatureC !== null && data?.temperatureC !== undefined && data.temperatureC >= highTempThresholdC;

  const state = isLoading ? 'Loading' : isError ? 'Error' : data ? 'Success' : 'Empty';

  return (
    <SectionScaffold
      title={dict.tabs.battery}
      subtitle={data ? `${data.levelPct ?? '—'}% • ${data.status} (${data.chargingSource})` : undefined}
      state={state}
      errorMessage={error instanceof Error ? error.message : undefined}
      onRetry={() => void refetch()}
    >
      {data && (
        <>
          {highTempWarning && (
            <View
              style={[
                styles.warningBanner,
                { backgroundColor: `${theme.colors.error}22`, borderColor: theme.colors.error },
              ]}
            >
              <AlertTriangle size={20} color={theme.colors.error} />
              <Text style={[styles.warningText, { color: theme.colors.error }]}>
                {language === 'ar'
                  ? `تحذير: حرارة البطارية مرتفعة (${data.temperatureC?.toFixed(1)} °C)`
                  : `High Battery Temperature Warning (${data.temperatureC?.toFixed(1)} °C)`}
              </Text>
            </View>
          )}

          <View
            style={[
              styles.gaugeCard,
              { backgroundColor: theme.colors.surface, borderColor: theme.colors.cardBorder },
            ]}
          >
            <CircularGauge
              percentage={data.levelPct ?? 0}
              size={112}
              label={data.status}
              sublabel={data.chargingSource}
              color={data.isCharging ? theme.colors.success : theme.accent}
            />
          </View>

          <InfoCard
            title={language === 'ar' ? 'مراقب قدرة الشحن (Power = V × A)' : 'Charging Power Monitor (Power = V × A)'}
            rows={[
              {
                label: 'Live Voltage',
                value: data.voltageVolts !== null ? `${data.voltageVolts.toFixed(3)} V` : dict.availability.MeasurementUnsupported,
              },
              {
                label: 'Live Current',
                value: data.currentAmps !== null ? `${data.currentAmps.toFixed(3)} A` : dict.availability.MeasurementUnsupported,
              },
              {
                label: 'Charging Power',
                value: data.isCharging
                  ? data.chargingPowerWatts !== null
                    ? `${data.chargingPowerWatts.toFixed(2)} W`
                    : dict.availability.MeasurementUnsupported
                  : '— (Not Charging)',
                accent: data.isCharging && data.chargingPowerWatts !== null,
              },
              {
                label: 'Discharging Power',
                value: !data.isCharging && data.dischargingPowerWatts !== null
                  ? `${data.dischargingPowerWatts.toFixed(2)} W`
                  : '—',
              },
              { label: 'Max Recorded Power', value: maxPower !== null ? `${maxPower.toFixed(2)} W` : '—' },
              { label: 'Min Recorded Power', value: minPower !== null ? `${minPower.toFixed(2)} W` : '—' },
              { label: 'Average Power', value: avgPower !== null ? `${avgPower.toFixed(2)} W` : '—' },
              { label: 'Session Duration', value: sessionDurationMs > 0 ? formatUptime(sessionDurationMs) : '—' },
            ]}
            footerNote={
              language === 'ar'
                ? 'ملاحظة: قد تختلف القدرة المقاسة من النظام عن قدرة الشاحن الفعلية بسبب استهلاك الجهاز وفقد الطاقة.'
                : 'Note: System-measured power may differ from charger output due to device consumption and conversion losses.'
            }
          />

          <MiniSparklineChart title="Charging Power (W)" values={powerHistory} unit=" W" />
          <MiniSparklineChart title="Battery Temperature (°C)" values={tempHistory} unit=" °C" />

          <InfoCard
            title={language === 'ar' ? 'تفاصيل البطارية' : 'Battery Details'}
            rows={[
              { label: 'Health', value: data.health },
              { label: 'Technology', value: data.technology ?? dict.availability.NotAvailable },
              {
                label: 'Temperature',
                value: data.temperatureC !== null ? `${data.temperatureC.toFixed(1)} °C` : dict.availability.NotAvailable,
              },
              {
                label: 'Charge Counter',
                value: data.remainingCapacityMah !== null ? `${Math.round(data.remainingCapacityMah)} mAh` : dict.availability.NotAvailable,
              },
            ]}
          />

          {sessions.length > 0 && (
            <InfoCard
              title={language === 'ar' ? 'سجل جلسات الشحن' : 'Recent Charging Sessions'}
              rows={sessions.map((s) => ({
                label: `${s.chargingSource} (${new Date(s.startedAt).toLocaleTimeString()})`,
                value: `${s.startLevel}% → ${s.endLevel ?? '…'}% | Max ${s.maxPowerWatts?.toFixed(1) ?? '—'} W`,
              }))}
            />
          )}
        </>
      )}
    </SectionScaffold>
  );
}

const styles = StyleSheet.create({
  gaugeCard: { borderWidth: 1, borderRadius: 16, padding: 20, alignItems: 'center' },
  warningBanner: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  warningText: { fontSize: 13, fontWeight: '700', flex: 1 },
});
