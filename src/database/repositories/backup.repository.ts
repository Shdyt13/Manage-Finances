import { db } from '../db';
import type { BackupHistoryRecord } from '../schema';

export const backupRepository = {
  async listAll(): Promise<BackupHistoryRecord[]> {
    const items = await db.backup_history.orderBy('createdAt').reverse().toArray();
    return items;
  },

  async add(record: BackupHistoryRecord): Promise<void> {
    await db.backup_history.put(record);
  },

  async getLatestByKind(
    kind: BackupHistoryRecord['kind'],
  ): Promise<BackupHistoryRecord | undefined> {
    const items = await db.backup_history.where('kind').equals(kind).sortBy('createdAt');
    return items[items.length - 1];
  },

  async pruneByKind(kind: BackupHistoryRecord['kind'], maxKeep: number): Promise<void> {
    const items = await db.backup_history.where('kind').equals(kind).sortBy('createdAt');
    if (items.length <= maxKeep) return;
    const toDelete = items.slice(0, items.length - maxKeep).map((r) => r.id);
    await db.backup_history.bulkDelete(toDelete);
  },

  async delete(id: string): Promise<void> {
    await db.backup_history.delete(id);
  },
};
