import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { DeviceInfoProNative } from '@modules/device-info';
import { InfoCard } from '@/components/InfoCard';
import { SectionScaffold } from '@/components/SectionScaffold';
import { useAppTheme } from '@/hooks/useAppTheme';
import { formatUptime } from '@/utils/formatters';

export function SystemScreen() {
  const { dict } = useAppTheme();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['system-info'],
    queryFn: () => DeviceInfoProNative.getSystemInfo(),
    refetchInterval: 5000,
  });

  const state = isLoading ? 'Loading' : isError ? 'Error' : data ? 'Success' : 'Empty';

  return (
    <SectionScaffold
      title={dict.tabs.system}
      subtitle={data ? `Android ${data.androidVersion} (API ${data.apiLevel})` : undefined}
      state={state}
      errorMessage={error instanceof Error ? error.message : undefined}
      onRetry={() => void refetch()}
    >
      {data && (
        <>
          <InfoCard
            title={dict.core.osBuild}
            rows={[
              { label: 'Android Version', value: data.androidVersion, accent: true },
              { label: 'API Level', value: data.apiLevel },
              { label: 'Security Patch', value: data.securityPatch ?? dict.availability.NotAvailable },
              { label: 'Build Number', value: data.buildNumber },
              { label: 'Build ID', value: data.buildId },
              { label: 'Build Type / Tags', value: `${data.buildType} / ${data.buildTags}` },
              { label: 'Uptime', value: formatUptime(data.uptimeMs), accent: true },
            ]}
          />

          <InfoCard
            title={dict.core.kernelLocale}
            rows={[
              { label: 'System Language', value: data.systemLanguage },
              { label: 'Locale Tag', value: data.locale },
              { label: 'Kernel', value: data.kernelInfo ?? dict.availability.RestrictedByAndroid },
            ]}
          />

          <InfoCard
            title={dict.core.sysProps}
            rows={Object.entries(data.systemProperties).map(([k, v]) => ({
              label: k,
              value: v ?? dict.availability.NotAvailable,
            }))}
          />
        </>
      )}
    </SectionScaffold>
  );
}
