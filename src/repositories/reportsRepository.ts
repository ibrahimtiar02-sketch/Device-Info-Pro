import { getDatabase } from '@/database/client';

export interface ReportRecord {
  id: number;
  title: string;
  reportType: 'full' | 'quick';
  format: 'pdf' | 'txt';
  fileUri: string;
  contentPreview: string | null;
  createdAt: number;
}

export const reportsRepository = {
  async save(params: Omit<ReportRecord, 'id' | 'createdAt'>): Promise<number> {
    const db = await getDatabase();
    const res = await db.runAsync(
      `INSERT INTO Reports (title, report_type, format, file_uri, content_preview, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        params.title,
        params.reportType,
        params.format,
        params.fileUri,
        params.contentPreview,
        Date.now(),
      ]
    );
    return res.lastInsertRowId;
  },

  async list(limit = 50): Promise<ReportRecord[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<{
      id: number;
      title: string;
      report_type: 'full' | 'quick';
      format: 'pdf' | 'txt';
      file_uri: string;
      content_preview: string | null;
      created_at: number;
    }>('SELECT * FROM Reports ORDER BY created_at DESC LIMIT ?', [limit]);

    return rows.map((r) => ({
      id: r.id,
      title: r.title,
      reportType: r.report_type,
      format: r.format,
      fileUri: r.file_uri,
      contentPreview: r.content_preview,
      createdAt: r.created_at,
    }));
  },

  async remove(id: number): Promise<void> {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM Reports WHERE id = ?', [id]);
  },
};
