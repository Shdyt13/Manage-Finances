import { db } from '../db';

export interface StoredPinConfig {
  hashBase64: string;
  saltBase64: string;
  iterations: number;
  createdAt: string;
  updatedAt: string;
}

export interface StoredLockoutState {
  failedAttempts: number;
  lockedUntil: number | null; // epoch ms
}

export interface StoredAutoLockConfig {
  inactivityMinutes: 0 | 1 | 5 | 15; // 0 = nonaktif
  lockOnBackground: boolean;
}

export const DEFAULT_AUTO_LOCK: StoredAutoLockConfig = {
  inactivityMinutes: 5,
  lockOnBackground: false,
};

export const securityRepository = {
  async getPinConfig(): Promise<StoredPinConfig | null> {
    const rec = await db.security.get('pin_config');
    return rec ? (rec.value as StoredPinConfig) : null;
  },

  async setPinConfig(config: StoredPinConfig): Promise<void> {
    await db.security.put({
      key: 'pin_config',
      value: config,
      updatedAt: new Date().toISOString(),
    });
  },

  async clearPinConfig(): Promise<void> {
    await db.security.bulkDelete(['pin_config', 'lockout_state']);
  },

  async getLockoutState(): Promise<StoredLockoutState> {
    const rec = await db.security.get('lockout_state');
    if (!rec) return { failedAttempts: 0, lockedUntil: null };
    return rec.value as StoredLockoutState;
  },

  async setLockoutState(state: StoredLockoutState): Promise<void> {
    await db.security.put({
      key: 'lockout_state',
      value: state,
      updatedAt: new Date().toISOString(),
    });
  },

  async getAutoLockConfig(): Promise<StoredAutoLockConfig> {
    const rec = await db.security.get('auto_lock_config');
    if (!rec) return { ...DEFAULT_AUTO_LOCK };
    return rec.value as StoredAutoLockConfig;
  },

  async setAutoLockConfig(config: StoredAutoLockConfig): Promise<void> {
    await db.security.put({
      key: 'auto_lock_config',
      value: config,
      updatedAt: new Date().toISOString(),
    });
  },

  async wipeAllLocalData(): Promise<void> {
    await db.transaction(
      'rw',
      [db.transactions, db.settings, db.security, db.backup_history],
      async () => {
        await db.transactions.clear();
        await db.settings.clear();
        await db.security.clear();
        await db.backup_history.clear();
      },
    );
  },
};
