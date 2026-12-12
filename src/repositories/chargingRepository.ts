import { getDatabase } from '@/database/client';

export interface ChargingSessionRecord {
  id: number;
  startedAt: number;
  endedAt: number | null;
  chargingSource: string;
  maxPowerWatts: number | null;
  minPowerWatts: number | null;
  avgPowerWatts: number | null;
  startLevel: number;
  endLevel: number | null;
}

export const chargingRepository = {
  async startSession(chargingSource: string, startLevel: number): Promise<number> {
    const db = await getDatabase();
    const res = await db.runAsync(
      `INSERT INTO ChargingSessions (started_at, charging_source, start_level)
       VALUES (?, ?, ?)`,
      [Date.now(), chargingSource, startLevel]
    );
    return res.lastInsertRowId;
  },

  async recordMeasurement(params: {
    sessionId: number;
    voltageVolts: number | null;
    currentAmps: number | null;
    powerWatts: number | null;
    temperatureC: number | null;
    batteryLevel: number;
  }): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `INSERT INTO ChargingMeasurements
       (session_id, voltage_volts, current_amps, power_watts, temperature_c, battery_level, recorded_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        params.sessionId,
        params.voltageVolts,
        params.currentAmps,
        params.powerWatts,
        params.temperatureC,
        params.batteryLevel,
        Date.now(),
      ]
    );
  },

  async updateSessionStats(
    sessionId: number,
    stats: {
      maxPowerWatts: number | null;
      minPowerWatts: number | null;
      avgPowerWatts: number | null;
      endLevel: number;
    }
  ): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `UPDATE ChargingSessions
       SET ended_at = ?, max_power_watts = ?, min_power_watts = ?, avg_power_watts = ?, end_level = ?
       WHERE id = ?`,
      [
        Date.now(),
        stats.maxPowerWatts,
        stats.minPowerWatts,
        stats.avgPowerWatts,
        stats.endLevel,
        sessionId,
      ]
    );
  },

  async listRecentSessions(limit = 20): Promise<ChargingSessionRecord[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<{
      id: number;
      started_at: number;
      ended_at: number | null;
      charging_source: string;
      max_power_watts: number | null;
      min_power_watts: number | null;
      avg_power_watts: number | null;
      start_level: number;
      end_level: number | null;
    }>('SELECT * FROM ChargingSessions ORDER BY started_at DESC LIMIT ?', [limit]);

    return rows.map((r) => ({
      id: r.id,
      startedAt: r.started_at,
      endedAt: r.ended_at,
      chargingSource: r.charging_source,
      maxPowerWatts: r.max_power_watts,
      minPowerWatts: r.min_power_watts,
      avgPowerWatts: r.avg_power_watts,
      startLevel: r.start_level,
      endLevel: r.end_level,
    }));
  },
};
