import * as SQLite from 'expo-sqlite';
import { MIGRATION_V1_SQL } from './schema';

const DB_NAME = 'device_info_pro.db';
const CURRENT_DB_VERSION = 1;

let dbInstance: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (dbInstance) {
    return dbInstance;
  }

  const db = await SQLite.openDatabaseAsync(DB_NAME);
  await runMigrations(db);
  dbInstance = db;
  return db;
}

async function runMigrations(db: SQLite.SQLiteDatabase): Promise<void> {
  const versionRow = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const currentVersion = versionRow?.user_version ?? 0;

  if (currentVersion < 1) {
    await db.execAsync(MIGRATION_V1_SQL);
    await db.execAsync(`PRAGMA user_version = ${CURRENT_DB_VERSION};`);
  }
}

/**
 * Enforces retention policy so MonitoringHistory and ChargingMeasurements
 * do not grow unbounded over time.
 */
export async function cleanupExpiredRecords(retentionDays = 30): Promise<void> {
  const db = await getDatabase();
  const safeDays = Math.max(1, Math.min(365, retentionDays));
  const cutoffMs = Date.now() - safeDays * 24 * 60 * 60 * 1000;

  await db.runAsync('DELETE FROM MonitoringHistory WHERE recorded_at < ?', [cutoffMs]);
  await db.runAsync('DELETE FROM ChargingMeasurements WHERE recorded_at < ?', [cutoffMs]);
}
