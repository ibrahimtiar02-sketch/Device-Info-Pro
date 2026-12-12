import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { DeviceInfoProNative } from '@modules/device-info';
import { InfoCard } from '@/components/InfoCard';
import { SectionScaffold } from '@/components/SectionScaffold';
import { useAppTheme } from '@/hooks/useAppTheme';

export function DeviceScreen() {
  const { dict } = useAppTheme();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['device-info'],
    queryFn: () => DeviceInfoProNative.getDeviceInfo(),
  });

  const state = isLoading ? 'Loading' : isError ? 'Error' : data ? 'Success' : 'Empty';

  return (
    <SectionScaffold
      title={dict.tabs.device}
      subtitle={data ? `${data.manufacturer} ${data.model}` : undefined}
      state={state}
      errorMessage={error instanceof Error ? error.message : undefined}
      onRetry={() => void refetch()}
    >
      {data && (
        <>
          <InfoCard
            title={dict.core.deviceIdentity}
            rows={[
              { label: 'Device Name', value: data.deviceName },
              { label: 'Manufacturer', value: data.manufacturer },
              { label: 'Brand', value: data.brand },
              { label: 'Model', value: data.model },
              { label: 'Device', value: data.device },
              { label: 'Product', value: data.product },
              { label: 'Device Type', value: data.deviceType, accent: true },
            ]}
          />

          <InfoCard
            title={dict.core.hardwarePlatform}
            rows={[
              { label: 'Hardware', value: data.hardware },
              { label: 'Board', value: data.board },
              { label: 'Bootloader', value: data.bootloader },
              { label: 'CPU Architecture', value: data.cpuArchitecture },
              { label: 'Supported ABIs', value: data.supportedAbis.join(', ') },
              { label: 'Build Fingerprint', value: data.fingerprint },
            ]}
          />

          <InfoCard
            title={dict.core.supportedFeatures}
            rows={data.hardwareFeatures.map((feat) => ({
              label: feat,
              value: dict.availability.Available,
              accent: true,
            }))}
          />
        </>
      )}
    </SectionScaffold>
  );
}
