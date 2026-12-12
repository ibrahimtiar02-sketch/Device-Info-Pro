import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { DeviceInfoProNative } from '@modules/device-info';
import { InfoCard } from '@/components/InfoCard';
import { SectionScaffold } from '@/components/SectionScaffold';
import { useAppTheme } from '@/hooks/useAppTheme';

export function SecurityScreen() {
  const { dict, language } = useAppTheme();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['security-info'],
    queryFn: () => DeviceInfoProNative.getSecurityInfo(),
  });

  const state = isLoading ? 'Loading' : isError ? 'Error' : data ? 'Success' : 'Empty';

  return (
    <SectionScaffold
      title={dict.tabs.security}
      subtitle={data ? `Security Patch: ${data.securityPatch ?? 'N/A'}` : undefined}
      state={state}
      errorMessage={error instanceof Error ? error.message : undefined}
      onRetry={() => void refetch()}
    >
      {data && (
        <>
          <InfoCard
            title="Device Security Posture"
            rows={[
              { label: 'Screen Lock Configured', value: data.isDeviceSecure ? dict.core.yes : dict.core.no, accent: true },
              { label: 'Storage Encryption', value: data.encryptionStatus },
              { label: 'Android Security Patch', value: data.securityPatch ?? dict.availability.NotAvailable },
              { label: 'Android Version', value: `${data.androidVersion} (API ${data.apiLevel})` },
              { label: 'Play Integrity Integration', value: data.playIntegrityStatus },
            ]}
            footerNote={
              language === 'ar'
                ? 'تنبيه: هذه الفحوصات تعكس إعدادات النظام المتاحة فقط ولا تضمن أمان الجهاز بشكل مطلق.'
                : 'Disclaimer: These checks reflect available system states only and do not guarantee complete device security.'
            }
          />

          <InfoCard
            title="App Permission States"
            rows={data.permissionStates.map((p) => ({
              label: p.name,
              value: p.status,
              accent: p.status === 'Granted',
            }))}
          />
        </>
      )}
    </SectionScaffold>
  );
}
