import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { DeviceInfoProNative } from '@modules/device-info';
import { InfoCard } from '@/components/InfoCard';
import { SectionScaffold } from '@/components/SectionScaffold';
import { useAppTheme } from '@/hooks/useAppTheme';

export function DisplayScreen() {
  const { dict } = useAppTheme();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['display-info'],
    queryFn: () => DeviceInfoProNative.getDisplayInfo(),
  });

  const state = isLoading ? 'Loading' : isError ? 'Error' : data ? 'Success' : 'Empty';

  return (
    <SectionScaffold
      title={dict.tabs.display}
      subtitle={data ? `${data.resolution} • ${Math.round(data.refreshRateHz)} Hz` : undefined}
      state={state}
      errorMessage={error instanceof Error ? error.message : undefined}
      onRetry={() => void refetch()}
    >
      {data && (
        <>
          <InfoCard
            title={dict.core.displayOverview}
            rows={[
              { label: 'Resolution', value: data.resolution, accent: true },
              {
                label: 'Screen Size (Approx)',
                value: data.screenSizeInches !== null ? `${data.screenSizeInches.toFixed(2)}"` : dict.availability.NotAvailable,
              },
              { label: 'Density Scale', value: `${data.density.toFixed(2)}x` },
              { label: 'DPI', value: `${data.dpi} dpi` },
              { label: 'Refresh Rate', value: `${Math.round(data.refreshRateHz)} Hz`, accent: true },
              { label: 'Rotation', value: `${data.rotationDegrees}°` },
            ]}
          />

          <InfoCard
            title={dict.core.displayCapabilities}
            rows={[
              { label: 'HDR Support', value: data.hdrSupported ? dict.core.yes : dict.core.no, accent: data.hdrSupported },
              {
                label: 'Wide Color Gamut',
                value: data.wideColorGamutSupported ? dict.core.yes : dict.core.no,
                accent: data.wideColorGamutSupported,
              },
            ]}
          />

          {data.supportedModes.length > 0 && (
            <InfoCard
              title={dict.core.displayModes}
              rows={data.supportedModes.map((m) => ({
                label: `Mode #${m.modeId}`,
                value: `${m.width} x ${m.height} @ ${Math.round(m.refreshRate)} Hz`,
              }))}
            />
          )}
        </>
      )}
    </SectionScaffold>
  );
}
