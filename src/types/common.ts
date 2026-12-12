export type AvailabilityStatus =
  | 'Available'
  | 'NotAvailable'
  | 'NotSupported'
  | 'PermissionRequired'
  | 'RestrictedByAndroid'
  | 'TemporarilyUnavailable'
  | 'MeasurementUnsupported';

export interface InfoField<T = string | number | boolean> {
  key: string;
  labelKey: string;
  value: T | null;
  unit?: string;
  status: AvailabilityStatus;
  reason?: string;
}

export type ScreenLoadState =
  | 'Loading'
  | 'Success'
  | 'Empty'
  | 'Error'
  | 'PermissionRequired'
  | 'NotSupported';

export type PermissionStatus =
  | 'Granted'
  | 'Denied'
  | 'PermanentlyDenied'
  | 'Restricted'
  | 'NotRequired';

export type TabId =
  | 'dashboard'
  | 'device'
  | 'system'
  | 'cpu'
  | 'gpu'
  | 'ram'
  | 'location'
  | 'network'
  | 'storage'
  | 'battery'
  | 'display'
  | 'camera'
  | 'sensors'
  | 'apps'
  | 'tests'
  | 'tools'
  | 'audio'
  | 'wireless'
  | 'security'
  | 'reports';

export interface TabDefinition {
  id: TabId;
  titleKey: string;
  icon: string;
  route: string;
  category: 'overview' | 'hardware' | 'connectivity' | 'diagnostics' | 'system';
}

export type ThemeMode = 'light' | 'dark' | 'system';
export type AppLanguage = 'ar' | 'en';
