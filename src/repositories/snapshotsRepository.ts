import { getDatabase } from '@/database/client';
import { DashboardSummaryNative } from '@modules/device-info';

export interface DeviceSnapshotRecord {
  id: number;
  label: string;
  manufacturer: string;
  model: string;
  androidVersion: string;
  apiLevel: number;
  payload: DashboardSummaryNative;
  createdAt: number;
}

export interface SnapshotDiffItem {
  field: string;
  previous: string;
  current: string;
}

export function compareSnapshots(
  prev: DashboardSummaryNative,
  curr: DashboardSummaryNative
): SnapshotDiffItem[] {
  const diffs: SnapshotDiffItem[] = [];
  const check = (field: string, a: string | number | null, b: string | number | null) => {
    if (String(a ?? '—') !== String(b ?? '—')) {
      diffs.push({ field, previous: String(a ?? '—'), current: String(b ?? '—') });
    }
  };

  check('Android Version', prev.androidVersion, curr.androidVersion);
  check('API Level', prev.apiLevel, curr.apiLevel);
  check('RAM Used (MB)', Math.round(prev.ramUsedBytes / 1048576), Math.round(curr.ramUsedBytes / 1048576));
  check('Storage Used (MB)', Math.round(prev.storageUsedBytes / 1048576), Math.round(curr.storageUsedBytes / 1048576));
  check('Battery (%)', prev.batteryLevel, curr.batteryLevel);
  check('Battery Temp (°C)', prev.batteryTemperatureC?.toFixed(1) ?? null, curr.batteryTemperatureC?.toFixed(1) ?? null);
  check('Network', prev.networkStatus, curr.networkStatus);
  return diffs;
}

export const snapshotsRepository = {
  async saveSnapshot(label: string, summary: DashboardSummaryNative): Promise<number> {
    const db = await getDatabase();
    const res = await db.runAsync(
      `INSERT INTO DeviceSnapshots (label, manufacturer, model, android_version, api_level, payload_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        label,
        summary.manufacturer,
        summary.model,
        summary.androidVersion,
        summary.apiLevel,
        JSON.stringify(summary),
        Date.now(),
      ]
    );
    return res.lastInsertRowId;
  },

  async listSnapshots(limit = 20): Promise<DeviceSnapshotRecord[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<{
      id: number;
      label: string;
      manufacturer: string;
      model: string;
      android_version: string;
      api_level: number;
      payload_json: string;
      created_at: number;
    }>('SELECT * FROM DeviceSnapshots ORDER BY created_at DESC LIMIT ?', [limit]);

    return rows.map((r) => ({
      id: r.id,
      label: r.label,
      manufacturer: r.manufacturer,
      model: r.model,
      androidVersion: r.android_version,
      apiLevel: r.api_level,
      payload: JSON.parse(r.payload_json) as DashboardSummaryNative,
      createdAt: r.created_at,
    }));
  },
};
