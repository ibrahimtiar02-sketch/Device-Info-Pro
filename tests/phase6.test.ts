import { compareSnapshots } from '../src/repositories/snapshotsRepository';
import type { DashboardSummaryNative } from '../modules/device-info';

const baseSummary: DashboardSummaryNative = {
  deviceName: 'Pixel',
  manufacturer: 'Google',
  model: 'Pixel 8',
  androidVersion: '14',
  apiLevel: 34,
  cpuName: 'Tensor G3',
  cpuCores: 9,
  gpuRenderer: 'Mali-G715',
  ramTotalBytes: 8 * 1024 ** 3,
  ramUsedBytes: 4 * 1024 ** 3,
  ramUsagePct: 50,
  storageTotalBytes: 128 * 1024 ** 3,
  storageUsedBytes: 64 * 1024 ** 3,
  storageUsagePct: 50,
  batteryLevel: 80,
  isCharging: false,
  batteryTemperatureC: 31.2,
  chargingPowerWatts: null,
  displayResolution: '1080 x 2400',
  refreshRateHz: 120,
  sensorsCount: 28,
  networkStatus: 'Wi-Fi',
};

describe('Phase 6 Snapshot Comparison', () => {
  it('detects changes between a saved snapshot and current device state', () => {
    const updated: DashboardSummaryNative = {
      ...baseSummary,
      androidVersion: '15',
      apiLevel: 35,
      batteryLevel: 65,
    };
    const diffs = compareSnapshots(baseSummary, updated);
    expect(diffs.some((d) => d.field === 'Android Version' && d.current === '15')).toBe(true);
    expect(diffs.some((d) => d.field === 'Battery (%)' && d.current === '65')).toBe(true);
  });
});
