import React from 'react';
import { PermissionsAndroid } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { DeviceInfoProNative } from '@modules/device-info';
import { InfoCard } from '@/components/InfoCard';
import { SectionScaffold } from '@/components/SectionScaffold';
import { useAppTheme } from '@/hooks/useAppTheme';

export function LocationScreen() {
  const { dict } = useAppTheme();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['location-info'],
    queryFn: () => DeviceInfoProNative.getLocationInfo(),
  });

  const handleRequestPermission = async () => {
    await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION);
    await refetch();
  };

  const state = isLoading
    ? 'Loading'
    : isError
      ? 'Error'
      : data && !data.permissionGranted
        ? 'PermissionRequired'
        : data
          ? 'Success'
          : 'Empty';

  return (
    <SectionScaffold
      title={dict.tabs.location}
      subtitle={data?.locationServicesEnabled ? 'Location Services Enabled' : 'Location Services Disabled'}
      state={state}
      errorMessage={error instanceof Error ? error.message : undefined}
      onRetry={() => void refetch()}
      onRequestPermission={() => void handleRequestPermission()}
    >
      {data && (
        <InfoCard
          title={dict.tabs.location}
          rows={[
            { label: 'Permission Status', value: data.permissionGranted ? 'Granted' : 'Denied', accent: true },
            { label: 'Location Services', value: data.locationServicesEnabled ? dict.core.yes : dict.core.no },
            { label: 'GPS Hardware', value: data.gpsHardwareAvailable ? dict.core.yes : dict.core.no },
            { label: 'GPS Provider Enabled', value: data.gpsProviderEnabled ? dict.core.yes : dict.core.no },
            { label: 'Active Provider', value: data.provider ?? dict.availability.NotAvailable },
            {
              label: 'Latitude',
              value: data.latitude !== null ? data.latitude.toFixed(6) : dict.availability.TemporarilyUnavailable,
            },
            {
              label: 'Longitude',
              value: data.longitude !== null ? data.longitude.toFixed(6) : dict.availability.TemporarilyUnavailable,
            },
            {
              label: 'Accuracy',
              value: data.accuracyMeters !== null ? `${data.accuracyMeters.toFixed(1)} m` : dict.availability.NotAvailable,
            },
          ]}
        />
      )}
    </SectionScaffold>
  );
}
