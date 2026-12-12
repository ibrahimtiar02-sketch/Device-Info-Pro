import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { DeviceInfoProNative } from '@modules/device-info';
import { InfoCard } from '@/components/InfoCard';
import { SectionScaffold } from '@/components/SectionScaffold';
import { useAppTheme } from '@/hooks/useAppTheme';

export function CameraScreen() {
  const { dict } = useAppTheme();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['camera-info'],
    queryFn: () => DeviceInfoProNative.getCameraInfo(),
  });

  const state = isLoading ? 'Loading' : isError ? 'Error' : data ? 'Success' : 'Empty';

  return (
    <SectionScaffold
      title={dict.tabs.camera}
      subtitle={data ? `${data.totalCount} Cameras (${data.rearCount} Rear, ${data.frontCount} Front)` : undefined}
      state={state}
      errorMessage={error instanceof Error ? error.message : undefined}
      onRetry={() => void refetch()}
    >
      {data && (
        <>
          <InfoCard
            title="Camera Summary"
            rows={[
              { label: 'Total Cameras', value: data.totalCount, accent: true },
              { label: 'Rear Cameras', value: data.rearCount },
              { label: 'Front Cameras', value: data.frontCount },
            ]}
          />
          {data.cameras.map((cam) => (
            <InfoCard
              key={cam.id}
              title={`Camera ID: ${cam.id} (${cam.facing})`}
              rows={[
                { label: 'Camera2 Hardware Level', value: cam.hardwareLevel, accent: true },
                { label: 'Flash Support', value: cam.flashSupported ? dict.core.yes : dict.core.no },
                { label: 'Supported FPS', value: cam.fpsRanges.join(', ') || '—' },
                { label: 'Top Resolutions', value: cam.topResolutions.join(', ') || '—' },
                { label: 'Capabilities', value: cam.capabilities.join(', ') || '—' },
              ]}
            />
          ))}
        </>
      )}
    </SectionScaffold>
  );
}
