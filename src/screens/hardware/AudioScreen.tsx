import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { DeviceInfoProNative } from '@modules/device-info';
import { InfoCard } from '@/components/InfoCard';
import { SectionScaffold } from '@/components/SectionScaffold';
import { useAppTheme } from '@/hooks/useAppTheme';

export function AudioScreen() {
  const { dict } = useAppTheme();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['audio-info'],
    queryFn: () => DeviceInfoProNative.getAudioInfo(),
  });

  const state = isLoading ? 'Loading' : isError ? 'Error' : data ? 'Success' : 'Empty';

  return (
    <SectionScaffold
      title={dict.tabs.audio}
      subtitle={
        data
          ? `${data.outputDevices.length} Output • ${data.inputDevices.length} Input`
          : undefined
      }
      state={state}
      errorMessage={error instanceof Error ? error.message : undefined}
      onRetry={() => void refetch()}
    >
      {data && (
        <>
          <InfoCard
            title="Audio Routing Status"
            rows={[
              { label: 'Speakerphone On', value: data.isSpeakerphoneOn ? dict.core.yes : dict.core.no },
              { label: 'Microphone Muted', value: data.isMicrophoneMute ? dict.core.yes : dict.core.no },
              { label: 'Detected Microphones', value: data.microphones.length, accent: true },
            ]}
          />

          <InfoCard
            title="Output Audio Devices"
            rows={data.outputDevices.map((d) => ({
              label: `${d.type} (${d.productName})`,
              value: `Rates: ${d.sampleRates.slice(0, 3).join(', ') || 'Auto'} | Ch: ${d.channelCounts.join(',') || 'Auto'}`,
            }))}
          />

          <InfoCard
            title="Input Audio Devices"
            rows={data.inputDevices.map((d) => ({
              label: `${d.type} (${d.productName})`,
              value: `Rates: ${d.sampleRates.slice(0, 3).join(', ') || 'Auto'} | Ch: ${d.channelCounts.join(',') || 'Auto'}`,
            }))}
          />
        </>
      )}
    </SectionScaffold>
  );
}
