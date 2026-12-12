export const MIGRATION_V1_SQL = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS DeviceSnapshots (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  label TEXT NOT NULL,
  manufacturer TEXT NOT NULL,
  model TEXT NOT NULL,
  android_version TEXT NOT NULL,
  api_level INTEGER NOT NULL,
  payload_json TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_snapshots_created ON DeviceSnapshots(created_at DESC);

CREATE TABLE IF NOT EXISTS DiagnosticTests (
  id TEXT PRIMARY KEY,
  name_key TEXT NOT NULL,
  category TEXT NOT NULL,
  requires_permission TEXT,
  is_interactive INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS TestResults (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  test_id TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Passed', 'Failed', 'NotAvailable', 'RequiresPermission', 'Skipped', 'Inconclusive')),
  duration_ms INTEGER NOT NULL DEFAULT 0,
  result_summary TEXT NOT NULL,
  details_json TEXT,
  executed_at INTEGER NOT NULL,
  FOREIGN KEY (test_id) REFERENCES DiagnosticTests(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_test_results_test_time ON TestResults(test_id, executed_at DESC);

CREATE TABLE IF NOT EXISTS ChargingSessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  started_at INTEGER NOT NULL,
  ended_at INTEGER,
  charging_source TEXT NOT NULL,
  max_power_watts REAL,
  min_power_watts REAL,
  avg_power_watts REAL,
  start_level INTEGER NOT NULL,
  end_level INTEGER
);
CREATE INDEX IF NOT EXISTS idx_charging_sessions_started ON ChargingSessions(started_at DESC);

CREATE TABLE IF NOT EXISTS ChargingMeasurements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id INTEGER NOT NULL,
  voltage_volts REAL,
  current_amps REAL,
  power_watts REAL,
  temperature_c REAL,
  battery_level INTEGER NOT NULL,
  recorded_at INTEGER NOT NULL,
  FOREIGN KEY (session_id) REFERENCES ChargingSessions(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_charging_meas_session ON ChargingMeasurements(session_id, recorded_at ASC);

CREATE TABLE IF NOT EXISTS Reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  report_type TEXT NOT NULL CHECK (report_type IN ('full', 'quick')),
  format TEXT NOT NULL CHECK (format IN ('pdf', 'txt')),
  file_uri TEXT NOT NULL,
  content_preview TEXT,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_reports_created ON Reports(created_at DESC);

CREATE TABLE IF NOT EXISTS Favorites (
  tab_id TEXT PRIMARY KEY,
  sort_order INTEGER NOT NULL,
  added_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_favorites_order ON Favorites(sort_order ASC);

CREATE TABLE IF NOT EXISTS UserSettings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS MonitoringHistory (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  metric_type TEXT NOT NULL CHECK (metric_type IN ('cpu', 'ram', 'battery', 'storage', 'network', 'temperature')),
  value_numeric REAL NOT NULL,
  unit TEXT NOT NULL,
  recorded_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_monitoring_type_time ON MonitoringHistory(metric_type, recorded_at DESC);
`;
