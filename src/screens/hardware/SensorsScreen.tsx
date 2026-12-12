import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { DeviceInfoProNative, SensorReadingEvent } from '@modules/device-info';
import { InfoCard } from '@/components/InfoCard';
import { SectionScaffold } from '@/components/SectionScaffold';
import { useAppTheme } from '@/hooks/useAppTheme';

export function SensorsScreen() {
  const { theme, dict, language } = useAppTheme();
  const [activeSensorType, setActiveSensorType] = useState<number | null>(null);
  const [liveReading, setLiveReading] = useState<SensorReadingEvent | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['sensors-list'],
    queryFn: () => DeviceInfoProNative.getSensorsList(),
  });

  useEffect(() => {
    const sub = DeviceInfoProNative.addListener?.('onSensorReading', (evt) => {
      setLiveReading(evt);
    });
    return () => {
      sub?.remove();
      DeviceInfoProNative.stopSensorStream();
    };
  }, []);

  const toggleLiveStream = (sensorType: number) => {
    if (activeSensorType === sensorType) {
      DeviceInfoProNative.stopSensorStream();
      setActiveSensorType(null);
      setLiveReading(null);
    } else {
      const started = DeviceInfoProNative.startSensorStream(sensorType);
      if (started) {
        setActiveSensorType(sensorType);
      }
    }
  };

  const state = isLoading ? 'Loading' : isError ? 'Error' : data ? 'Success' : 'Empty';

  return (
    <SectionScaffold
      title={dict.tabs.sensors}
      subtitle={data ? `${data.length} ${language === 'ar' ? 'مستشعراً متاحاً' : 'Sensors Available'}` : undefined}
      state={state}
      errorMessage={error instanceof Error ? error.message : undefined}
      onRetry={() => void refetch()}
    >
      {liveReading && (
        <InfoCard
          title={`Live: ${liveReading.sensorName}`}
          rows={[
            {
              label: 'Values',
              value: liveReading.values.map((v) => v.toFixed(3)).join(' | '),
              accent: true,
            },
            { label: 'Accuracy', value: liveReading.accuracy },
          ]}
        />
      )}

      {data?.map((sensor, idx) => {
        const isStreaming = activeSensorType === sensor.type;
        return (
          <View key={`${sensor.type}-${idx}`} style={styles.sensorBlock}>
            <InfoCard
              title={sensor.name}
              rows={[
                { label: 'Vendor', value: sensor.vendor },
                { label: 'Version', value: sensor.version },
                { label: 'Resolution', value: sensor.resolution.toFixed(4) },
                { label: 'Power', value: `${sensor.powerMa.toFixed(2)} mA` },
                { label: 'Max Range', value: sensor.maxRange.toFixed(2) },
                { label: 'Reporting Mode', value: sensor.reportingMode },
              ]}
            />
            <TouchableOpacity
              onPress={() => toggleLiveStream(sensor.type)}
              style={[
                styles.streamBtn,
                {
                  backgroundColor: isStreaming ? theme.colors.error : theme.colors.surfaceElevated,
                  borderColor: isStreaming ? theme.colors.error : theme.colors.cardBorder,
                },
              ]}
            >
              <Text
                style={{
                  color: isStreaming ? '#FFFFFF' : theme.colors.textPrimary,
                  fontWeight: '600',
                  fontSize: 12,
                }}
              >
                {isStreaming
                  ? language === 'ar' ? 'إيقاف البث الحي' : 'Stop Live Stream'
                  : language === 'ar' ? 'مراقبة مباشرة' : 'Monitor Live'}
              </Text>
            </TouchableOpacity>
          </View>
        );
      })}
    </SectionScaffold>
  );
}

const styles = StyleSheet.create({
  sensorBlock: { gap: 6 },
  streamBtn: {
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 8,
    alignItems: 'center',
  },
});
