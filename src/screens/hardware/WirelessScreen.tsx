import React from 'react';
import { PermissionsAndroid, Platform } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { DeviceInfoProNative } from '@modules/device-info';
import { InfoCard } from '@/components/InfoCard';
import { SectionScaffold } from '@/components/SectionScaffold';
import { useAppTheme } from '@/hooks/useAppTheme';

export function WirelessScreen() {
  const { dict } = useAppTheme();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['wireless-info'],
    queryFn: () => DeviceInfoProNative.getWirelessInfo(),
  });

  const handleRequestBluetooth = async () => {
    if (Platform.OS === 'android' && Platform.Version >= 31) {
      await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT);
      await refetch();
    }
  };

  const state = isLoading ? 'Loading' : isError ? 'Error' : data ? 'Success' : 'Empty';

  return (
    <SectionScaffold
      title={dict.tabs.wireless}
      state={state}
      errorMessage={error instanceof Error ? error.message : undefined}
      onRetry={() => void refetch()}
      onRequestPermission={() => void handleRequestBluetooth()}
    >
      {data && (
        <>
          <InfoCard
            title="Wi-Fi & Bluetooth"
            rows={[
              { label: 'Wi-Fi Supported', value: data.wifiSupported ? dict.core.yes : dict.core.no },
              { label: 'Wi-Fi Enabled', value: data.wifiEnabled ? dict.core.yes : dict.core.no },
              { label: 'Bluetooth Supported', value: data.bluetoothSupported ? dict.core.yes : dict.core.no },
              { label: 'Bluetooth LE', value: data.bleSupported ? dict.core.yes : dict.core.no },
              { label: 'Bluetooth Enabled', value: data.bluetoothEnabled ? dict.core.yes : dict.core.no },
              {
                label: 'Paired Bluetooth Devices',
                value: data.bluetoothPermissionGranted
                  ? data.pairedBluetoothDevices.join(', ') || 'None'
                  : dict.availability.PermissionRequired,
              },
            ]}
          />

          <InfoCard
            title="NFC & USB Host"
            rows={[
              { label: 'NFC Supported', value: data.nfcSupported ? dict.core.yes : dict.core.no },
              { label: 'NFC Enabled', value: data.nfcEnabled ? dict.core.yes : dict.core.no },
              { label: 'USB Host (OTG)', value: data.usbHostSupported ? dict.core.yes : dict.core.no },
              {
                label: 'Connected USB Devices',
                value: data.connectedUsbDevices.join('\n') || 'None',
              },
            ]}
          />
        </>
      )}
    </SectionScaffold>
  );
}
