import { requireNativeModule } from 'expo-modules-core';

export interface ModuleHealthResult {
  status: string;
  apiLevel: number;
  release: string;
  manufacturer: string;
  model: string;
}

export interface DashboardSummaryNative {
  deviceName: string;
  manufacturer: string;
  model: string;
  androidVersion: string;
  apiLevel: number;
  cpuName: string | null;
  cpuCores: number;
  gpuRenderer: string | null;
  ramTotalBytes: number;
  ramUsedBytes: number;
  ramUsagePct: number;
  storageTotalBytes: number;
  storageUsedBytes: number;
  storageUsagePct: number;
  batteryLevel: number | null;
  isCharging: boolean;
  batteryTemperatureC: number | null;
  chargingPowerWatts: number | null;
  displayResolution: string;
  refreshRateHz: number;
  sensorsCount: number;
  networkStatus: string;
}

export interface DeviceInfoNative {
  deviceName: string;
  manufacturer: string;
  brand: string;
  model: string;
  device: string;
  product: string;
  hardware: string;
  board: string;
  bootloader: string;
  fingerprint: string;
  supportedAbis: string[];
  cpuArchitecture: string;
  deviceType: string;
  hardwareFeatures: string[];
}

export interface SystemInfoNative {
  androidVersion: string;
  apiLevel: number;
  codename: string;
  securityPatch: string | null;
  buildNumber: string;
  buildId: string;
  buildType: string;
  buildTags: string;
  kernelInfo: string | null;
  uptimeMs: number;
  systemLanguage: string;
  locale: string;
  systemProperties: Record<string, string | null>;
}

export interface CpuCoreFrequency {
  coreIndex: number;
  currentMHz: number | null;
  minMHz: number | null;
  maxMHz: number | null;
}

export interface CpuInfoNative {
  processorName: string;
  architecture: string;
  coreCount: number;
  supportedAbis: string[];
  minFrequencyMHz: number | null;
  maxFrequencyMHz: number | null;
  coreFrequencies: CpuCoreFrequency[];
  capabilities: string[];
  perCoreUsageRestricted: boolean;
  perCoreUsageReason: string | null;
}

export interface GpuInfoNative {
  renderer: string | null;
  vendor: string | null;
  openGlEsVersion: string | null;
  vulkanSupported: boolean;
  vulkanVersionRaw: number | null;
  extensionsCount: number;
  extensions: string[];
}

export interface RamInfoNative {
  totalBytes: number;
  usedBytes: number;
  availableBytes: number;
  usagePercentage: number;
  lowMemory: boolean;
  thresholdBytes: number;
}

export interface StorageVolumeNative {
  description: string;
  isPrimary: boolean;
  isRemovable: boolean;
  state: string;
  totalBytes: number | null;
  freeBytes: number | null;
}

export interface StorageInfoNative {
  totalBytes: number;
  usedBytes: number;
  freeBytes: number;
  usagePercentage: number;
  appStorageBytes: number;
  volumes: StorageVolumeNative[];
}

export interface StorageBenchmarkResult {
  status: string;
  testSizeMb?: number;
  writeSpeedMbPerSec?: number;
  readSpeedMbPerSec?: number;
  writeDurationMs?: number;
  readDurationMs?: number;
  error?: string;
}

export interface DisplayModeNative {
  modeId: number;
  width: number;
  height: number;
  refreshRate: number;
}

export interface DisplayInfoNative {
  widthPx: number;
  heightPx: number;
  resolution: string;
  screenSizeInches: number | null;
  density: number;
  dpi: number;
  refreshRateHz: number;
  rotationDegrees: number;
  hdrSupported: boolean;
  wideColorGamutSupported: boolean;
  supportedModes: DisplayModeNative[];
}

export interface BatteryInfoNative {
  levelPct: number | null;
  status: string;
  isCharging: boolean;
  chargingSource: string;
  health: string;
  technology: string | null;
  temperatureC: number | null;
  voltageVolts: number | null;
  currentAmps: number | null;
  powerWatts: number | null;
  chargingPowerWatts: number | null;
  dischargingPowerWatts: number | null;
  powerFlowState: 'Charging' | 'Discharging' | 'Unsupported';
  remainingCapacityMah: number | null;
  measurementSupported: boolean;
}

export interface LocationInfoNative {
  permissionGranted: boolean;
  locationServicesEnabled: boolean;
  gpsHardwareAvailable: boolean;
  gpsProviderEnabled: boolean;
  provider: string | null;
  latitude: number | null;
  longitude: number | null;
  accuracyMeters: number | null;
}

export interface NetworkInfoNative {
  connectionType: string;
  wifiEnabled: boolean;
  internetAvailable: boolean;
  localIp: string | null;
  downstreamBandwidthKbps: number | null;
  upstreamBandwidthKbps: number | null;
  capabilities: string[];
}

export interface WirelessInfoNative {
  wifiSupported: boolean;
  wifiEnabled: boolean;
  bluetoothSupported: boolean;
  bleSupported: boolean;
  bluetoothEnabled: boolean;
  bluetoothPermissionGranted: boolean;
  pairedBluetoothDevices: string[];
  nfcSupported: boolean;
  nfcEnabled: boolean;
  usbHostSupported: boolean;
  connectedUsbDevices: string[];
}

export interface CameraDeviceNative {
  id: string;
  facing: string;
  hardwareLevel: string;
  flashSupported: boolean;
  fpsRanges: string[];
  topResolutions: string[];
  capabilities: string[];
}

export interface CameraInfoNative {
  totalCount: number;
  frontCount: number;
  rearCount: number;
  cameras: CameraDeviceNative[];
}

export interface SensorItemNative {
  name: string;
  type: number;
  stringType: string;
  vendor: string;
  version: number;
  resolution: number;
  powerMa: number;
  maxRange: number;
  reportingMode: string;
}

export interface SensorReadingEvent {
  sensorType: number;
  sensorName: string;
  values: number[];
  accuracy: number;
  timestampNs: number;
}

export interface AudioDeviceNative {
  id: number;
  productName: string;
  type: string;
  sampleRates: number[];
  channelCounts: number[];
}

export interface AudioMicrophoneNative {
  id: number;
  description: string;
  address: string;
}

export interface AudioInfoNative {
  inputDevices: AudioDeviceNative[];
  outputDevices: AudioDeviceNative[];
  microphones: AudioMicrophoneNative[];
  isSpeakerphoneOn: boolean;
  isMicrophoneMute: boolean;
}

export interface PermissionStateNative {
  name: string;
  permission: string;
  status: string;
}

export interface SecurityInfoNative {
  isDeviceSecure: boolean;
  isKeyguardLocked: boolean;
  encryptionStatus: string;
  securityPatch: string | null;
  androidVersion: string;
  apiLevel: number;
  permissionStates: PermissionStateNative[];
  playIntegrityStatus: string;
}

export interface InstalledAppNative {
  name: string;
  packageName: string;
  versionName: string;
  versionCode: number;
  isSystemApp: boolean;
  firstInstallTime: number;
  lastUpdateTime: number;
  apkSizeBytes: number | null;
  permissionsCount: number;
  permissions: string[];
}

export interface InstalledAppsResponse {
  totalVisible: number;
  packageVisibilityNote: string | null;
  apps: InstalledAppNative[];
}

export interface FlashlightResult {
  supported: boolean;
  enabled: boolean;
  cameraId?: string;
  error?: string;
}

export interface VibrationTestResult {
  supported: boolean;
  triggered: boolean;
  reason?: string;
}

export interface SpeakerTestResult {
  played: boolean;
  frequencyHz?: number;
  error?: string;
}

export interface MicTestResult {
  permissionGranted: boolean;
  supported?: boolean;
  peakRms?: number;
  peakDbfs?: number;
  error?: string;
}

export interface CameraTestResult {
  permissionGranted: boolean;
  supported?: boolean;
  cameraId?: string;
  opened: boolean;
  errorCode?: number | null;
  error?: string;
}

export interface CpuBenchmarkResult {
  primesFound: number;
  durationMs: number;
}

export interface HardwareAuditResult {
  supportedCount: number;
  totalChecked: number;
  features: Record<string, boolean>;
}

interface DeviceInfoProNativeModule {
  getModuleHealth(): ModuleHealthResult;
  getDashboardSummary(): Promise<DashboardSummaryNative>;
  getDeviceInfo(): Promise<DeviceInfoNative>;
  getSystemInfo(): Promise<SystemInfoNative>;
  getCpuInfo(): Promise<CpuInfoNative>;
  getGpuInfo(): Promise<GpuInfoNative>;
  getRamInfo(): Promise<RamInfoNative>;
  getStorageInfo(): Promise<StorageInfoNative>;
  runSafeStorageBenchmark(): Promise<StorageBenchmarkResult>;
  getDisplayInfo(): Promise<DisplayInfoNative>;
  getBatteryInfo(): Promise<BatteryInfoNative>;
  getLocationInfo(): Promise<LocationInfoNative>;
  getNetworkInfo(): Promise<NetworkInfoNative>;
  getWirelessInfo(): Promise<WirelessInfoNative>;
  getCameraInfo(): Promise<CameraInfoNative>;
  getSensorsList(): Promise<SensorItemNative[]>;
  getAudioInfo(): Promise<AudioInfoNative>;
  getSecurityInfo(): Promise<SecurityInfoNative>;
  getInstalledApps(): Promise<InstalledAppsResponse>;
  setFlashlight(enabled: boolean): Promise<FlashlightResult>;
  triggerVibration(): Promise<VibrationTestResult>;
  playSpeakerTestTone(): Promise<SpeakerTestResult>;
  sampleMicrophoneLevel(): Promise<MicTestResult>;
  testCameraSession(): Promise<CameraTestResult>;
  runCpuBenchmark(): Promise<CpuBenchmarkResult>;
  runHardwareAvailabilityAudit(): Promise<HardwareAuditResult>;
  startSensorStream(sensorType: number): boolean;
  stopSensorStream(): void;
  addListener?(eventName: string, listener: (event: SensorReadingEvent) => void): { remove: () => void };
}

export default requireNativeModule<DeviceInfoProNativeModule>('DeviceInfoPro');
