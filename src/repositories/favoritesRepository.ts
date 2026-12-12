import { getDatabase } from '@/database/client';
import { TabId } from '@/types/common';

export interface FavoriteRecord {
  tabId: TabId;
  sortOrder: number;
  addedAt: number;
}

export const favoritesRepository = {
  async list(): Promise<FavoriteRecord[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<{ tab_id: TabId; sort_order: number; added_at: number }>(
      'SELECT tab_id, sort_order, added_at FROM Favorites ORDER BY sort_order ASC'
    );
    return rows.map((r) => ({
      tabId: r.tab_id,
      sortOrder: r.sort_order,
      addedAt: r.added_at,
    }));
  },

  async add(tabId: TabId): Promise<void> {
    const db = await getDatabase();
    const maxRow = await db.getFirstAsync<{ max_order: number | null }>(
      'SELECT MAX(sort_order) AS max_order FROM Favorites'
    );
    const nextOrder = (maxRow?.max_order ?? -1) + 1;
    await db.runAsync(
      'INSERT OR IGNORE INTO Favorites (tab_id, sort_order, added_at) VALUES (?, ?, ?)',
      [tabId, nextOrder, Date.now()]
    );
  },

  async remove(tabId: TabId): Promise<void> {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM Favorites WHERE tab_id = ?', [tabId]);
  },
};
