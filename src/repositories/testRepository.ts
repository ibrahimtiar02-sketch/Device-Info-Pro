import { getDatabase } from '@/database/client';
import { DIAGNOSTIC_TESTS, DiagnosticStatus } from '@/features/tests/testsCatalog';

export interface TestResultRecord {
  id: number;
  testId: string;
  status: DiagnosticStatus;
  durationMs: number;
  resultSummary: string;
  executedAt: number;
}

export const testRepository = {
  async ensureSeeded(): Promise<void> {
    const db = await getDatabase();
    for (const t of DIAGNOSTIC_TESTS) {
      await db.runAsync(
        `INSERT OR IGNORE INTO DiagnosticTests (id, name_key, category, requires_permission, is_interactive)
         VALUES (?, ?, ?, ?, ?)`,
        [t.id, t.nameEn, t.category, t.requiresPermission ?? null, t.isInteractive ? 1 : 0]
      );
    }
  },

  async saveResult(params: {
    testId: string;
    status: DiagnosticStatus;
    durationMs: number;
    resultSummary: string;
    detailsJson?: string;
  }): Promise<void> {
    await this.ensureSeeded();
    const db = await getDatabase();
    await db.runAsync(
      `INSERT INTO TestResults (test_id, status, duration_ms, result_summary, details_json, executed_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        params.testId,
        params.status,
        Math.round(params.durationMs),
        params.resultSummary,
        params.detailsJson ?? null,
        Date.now(),
      ]
    );
  },

  async getLatestByTest(): Promise<Record<string, TestResultRecord>> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<{
      id: number;
      test_id: string;
      status: DiagnosticStatus;
      duration_ms: number;
      result_summary: string;
      executed_at: number;
    }>('SELECT id, test_id, status, duration_ms, result_summary, executed_at FROM TestResults ORDER BY executed_at DESC');

    const map: Record<string, TestResultRecord> = {};
    for (const row of rows) {
      if (!map[row.test_id]) {
        map[row.test_id] = {
          id: row.id,
          testId: row.test_id,
          status: row.status,
          durationMs: row.duration_ms,
          resultSummary: row.result_summary,
          executedAt: row.executed_at,
        };
      }
    }
    return map;
  },

  async listHistory(limit = 50): Promise<TestResultRecord[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<{
      id: number;
      test_id: string;
      status: DiagnosticStatus;
      duration_ms: number;
      result_summary: string;
      executed_at: number;
    }>(
      'SELECT id, test_id, status, duration_ms, result_summary, executed_at FROM TestResults ORDER BY executed_at DESC LIMIT ?',
      [limit]
    );
    return rows.map((r) => ({
      id: r.id,
      testId: r.test_id,
      status: r.status,
      durationMs: r.duration_ms,
      resultSummary: r.result_summary,
      executedAt: r.executed_at,
    }));
  },
};
