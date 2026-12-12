import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { MAIN_TABS } from '@/navigation/tabsConfig';
import { AppsScreen } from '@/screens/apps/AppsScreen';
import { CpuScreen } from '@/screens/core/CpuScreen';
import { DashboardScreen } from '@/screens/core/DashboardScreen';
import { DeviceScreen } from '@/screens/core/DeviceScreen';
import { DisplayScreen } from '@/screens/core/DisplayScreen';
import { GpuScreen } from '@/screens/core/GpuScreen';
import { RamScreen } from '@/screens/core/RamScreen';
import { StorageScreen } from '@/screens/core/StorageScreen';
import { SystemScreen } from '@/screens/core/SystemScreen';
import { AudioScreen } from '@/screens/hardware/AudioScreen';
import { BatteryScreen } from '@/screens/hardware/BatteryScreen';
import { CameraScreen } from '@/screens/hardware/CameraScreen';
import { LocationScreen } from '@/screens/hardware/LocationScreen';
import { NetworkScreen } from '@/screens/hardware/NetworkScreen';
import { SecurityScreen } from '@/screens/hardware/SecurityScreen';
import { SensorsScreen } from '@/screens/hardware/SensorsScreen';
import { WirelessScreen } from '@/screens/hardware/WirelessScreen';
import { ReportsScreen } from '@/screens/reports/ReportsScreen';
import { TestsScreen } from '@/screens/tests/TestsScreen';
import { ToolsScreen } from '@/screens/tools/ToolsScreen';
import { TabId } from '@/types/common';

export default function TabSectionScreen() {
  const { tab } = useLocalSearchParams<{ tab?: string }>();
  const tabId = (MAIN_TABS.some((t) => t.id === (tab as TabId)) ? tab : 'dashboard') as TabId;

  switch (tabId) {
    case 'dashboard':
      return <DashboardScreen />;
    case 'device':
      return <DeviceScreen />;
    case 'system':
      return <SystemScreen />;
    case 'cpu':
      return <CpuScreen />;
    case 'gpu':
      return <GpuScreen />;
    case 'ram':
      return <RamScreen />;
    case 'storage':
      return <StorageScreen />;
    case 'display':
      return <DisplayScreen />;
    case 'battery':
      return <BatteryScreen />;
    case 'location':
      return <LocationScreen />;
    case 'network':
      return <NetworkScreen />;
    case 'camera':
      return <CameraScreen />;
    case 'sensors':
      return <SensorsScreen />;
    case 'audio':
      return <AudioScreen />;
    case 'wireless':
      return <WirelessScreen />;
    case 'security':
      return <SecurityScreen />;
    case 'apps':
      return <AppsScreen />;
    case 'tools':
      return <ToolsScreen />;
    case 'tests':
      return <TestsScreen />;
    case 'reports':
      return <ReportsScreen />;
  }
}
