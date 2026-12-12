import { TabDefinition } from '@/types/common';

export const MAIN_TABS: readonly TabDefinition[] = [
  { id: 'dashboard', titleKey: 'tabs.dashboard', icon: 'LayoutDashboard', route: '/(tabs)/dashboard', category: 'overview' },
  { id: 'device', titleKey: 'tabs.device', icon: 'Smartphone', route: '/(tabs)/device', category: 'overview' },
  { id: 'system', titleKey: 'tabs.system', icon: 'Settings2', route: '/(tabs)/system', category: 'system' },
  { id: 'cpu', titleKey: 'tabs.cpu', icon: 'Cpu', route: '/(tabs)/cpu', category: 'hardware' },
  { id: 'gpu', titleKey: 'tabs.gpu', icon: 'Layers', route: '/(tabs)/gpu', category: 'hardware' },
  { id: 'ram', titleKey: 'tabs.ram', icon: 'MemoryStick', route: '/(tabs)/ram', category: 'hardware' },
  { id: 'location', titleKey: 'tabs.location', icon: 'MapPin', route: '/(tabs)/location', category: 'connectivity' },
  { id: 'network', titleKey: 'tabs.network', icon: 'Wifi', route: '/(tabs)/network', category: 'connectivity' },
  { id: 'storage', titleKey: 'tabs.storage', icon: 'HardDrive', route: '/(tabs)/storage', category: 'hardware' },
  { id: 'battery', titleKey: 'tabs.battery', icon: 'BatteryCharging', route: '/(tabs)/battery', category: 'hardware' },
  { id: 'display', titleKey: 'tabs.display', icon: 'Monitor', route: '/(tabs)/display', category: 'hardware' },
  { id: 'camera', titleKey: 'tabs.camera', icon: 'Camera', route: '/(tabs)/camera', category: 'hardware' },
  { id: 'sensors', titleKey: 'tabs.sensors', icon: 'Activity', route: '/(tabs)/sensors', category: 'hardware' },
  { id: 'apps', titleKey: 'tabs.apps', icon: 'Grid', route: '/(tabs)/apps', category: 'system' },
  { id: 'tests', titleKey: 'tabs.tests', icon: 'CheckCircle2', route: '/(tabs)/tests', category: 'diagnostics' },
  { id: 'tools', titleKey: 'tabs.tools', icon: 'Wrench', route: '/(tabs)/tools', category: 'diagnostics' },
  { id: 'audio', titleKey: 'tabs.audio', icon: 'Volume2', route: '/(tabs)/audio', category: 'hardware' },
  { id: 'wireless', titleKey: 'tabs.wireless', icon: 'Bluetooth', route: '/(tabs)/wireless', category: 'connectivity' },
  { id: 'security', titleKey: 'tabs.security', icon: 'ShieldCheck', route: '/(tabs)/security', category: 'system' },
  { id: 'reports', titleKey: 'tabs.reports', icon: 'FileText', route: '/(tabs)/reports', category: 'diagnostics' },
] as const;
