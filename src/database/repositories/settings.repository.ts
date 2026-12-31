import { db } from '../db';
import type { PersistedSettings } from '../schema';

export const DEFAULT_PERSISTED_SETTINGS: PersistedSettings = {
  theme: 'adaptive',
  currency: 'IDR',
  openingBalance: 0,
  openingBalanceConfigured: false,
  hideBalances: false,
};

export const settingsRepository = {
  async get<K extends keyof PersistedSettings>(key: K): Promise<PersistedSettings[K]> {
    const record = await db.settings.get(key);
    if (!record) return DEFAULT_PERSISTED_SETTINGS[key];
    return record.value as PersistedSettings[K];
  },

  async set<K extends keyof PersistedSettings>(
    key: K,
    value: PersistedSettings[K],
  ): Promise<void> {
    await db.settings.put({
      key,
      value,
      updatedAt: new Date().toISOString(),
    });
  },

  async getAll(): Promise<PersistedSettings> {
    const rows = await db.settings.toArray();
    const result: PersistedSettings = { ...DEFAULT_PERSISTED_SETTINGS };

    for (const row of rows) {
      if (row.key in result) {
        (result as unknown as Record<string, unknown>)[row.key] = row.value;
      }
    }

    return result;
  },
};
