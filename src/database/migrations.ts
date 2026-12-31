import { APP_VERSION, DB_VERSION, db } from './db';

function generateInstallId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `inst_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Menjamin metadata dasar instalasi dan versi database tercatat dengan terkontrol.
 * Tidak menghapus data pengguna yang sudah ada.
 */
export async function ensureDatabaseInitialized(): Promise<void> {
  const now = new Date().toISOString();

  await db.transaction('rw', db.metadata, async () => {
    const existingInstallId = await db.metadata.get('installId');
    if (!existingInstallId) {
      await db.metadata.put({
        key: 'installId',
        value: generateInstallId(),
        updatedAt: now,
      });
    }

    await db.metadata.bulkPut([
      { key: 'dbVersion', value: DB_VERSION, updatedAt: now },
      { key: 'appVersion', value: APP_VERSION, updatedAt: now },
    ]);
  });
}
