import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { DeviceInfoProNative } from '@modules/device-info';
import { InfoCard } from '@/components/InfoCard';
import { SectionScaffold } from '@/components/SectionScaffold';
import { useAppTheme } from '@/hooks/useAppTheme';

export function GpuScreen() {
  const { dict } = useAppTheme();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['gpu-info'],
    queryFn: () => DeviceInfoProNative.getGpuInfo(),
  });

  const state = isLoading ? 'Loading' : isError ? 'Error' : data ? 'Success' : 'Empty';

  return (
    <SectionScaffold
      title={dict.tabs.gpu}
      subtitle={data?.renderer ?? undefined}
      state={state}
      errorMessage={error instanceof Error ? error.message : undefined}
      onRetry={() => void refetch()}
    >
      {data && (
        <>
          <InfoCard
            title={dict.core.gpuOverview}
            rows={[
              { label: 'GPU Renderer', value: data.renderer ?? dict.availability.NotAvailable, accent: true },
              { label: 'GPU Vendor', value: data.vendor ?? dict.availability.NotAvailable },
              { label: 'OpenGL ES Version', value: data.openGlEsVersion ?? dict.availability.NotAvailable },
              {
                label: 'Vulkan Support',
                value: data.vulkanSupported ? dict.core.yes : dict.core.no,
                accent: data.vulkanSupported,
              },
              {
                label: 'Vulkan Hardware Version',
                value: data.vulkanVersionRaw !== null ? `0x${data.vulkanVersionRaw.toString(16)}` : dict.availability.NotSupported,
              },
              { label: 'OpenGL Extensions Count', value: data.extensionsCount },
            ]}
          />

          {data.extensions.length > 0 && (
            <InfoCard
              title={dict.core.gpuExtensions}
              rows={[{ label: 'Extensions (Sample)', value: data.extensions.join('\n') }]}
            />
          )}
        </>
      )}
    </SectionScaffold>
  );
}
