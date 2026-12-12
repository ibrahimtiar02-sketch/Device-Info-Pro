import { getDatabase } from '@/database/client';

export type MonitoringMetricType = 'cpu' | 'ram' | 'battery' | 'storage' | 'network' | 'temperature';

export const monitoringRepository = {
  async record(metricType: MonitoringMetricType, valueNumeric: number, unit: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      'INSERT INTO MonitoringHistory (metric_type, value_numeric, unit, recorded_at) VALUES (?, ?, ?, ?)',
      [metricType, valueNumeric, unit, Date.now()]
    );
  },
};
