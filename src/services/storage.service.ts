import {
  ensureDatabaseInitialized,
  settingsRepository,
  type PersistedSettings,
} from '@/database';
import { openingBalanceSchema } from '@/utils/validation';

export interface StorageEstimateInfo {
  supported: boolean;
  usageBytes: number;
  quotaBytes: number;
  percentUsed: number;
  isLowSpace: boolean;
}

export const storageService = {
  async initialize(): Promise<PersistedSettings> {
    await ensureDatabaseInitialized();
    return settingsRepository.getAll();
  },

  async getSettings(): Promise<PersistedSettings> {
    return settingsRepository.getAll();
  },

  async setOpeningBalance(amount: number): Promise<number> {
    const parsed = openingBalanceSchema.parse({ openingBalance: amount });
    await settingsRepository.set('openingBalance', parsed.openingBalance);
    await settingsRepository.set('openingBalanceConfigured', true);
    return parsed.openingBalance;
  },

  async getStorageEstimate(): Promise<StorageEstimateInfo> {
    if (typeof navigator === 'undefined' || !navigator.storage?.estimate) {
      return {
        supported: false,
        usageBytes: 0,
        quotaBytes: 0,
        percentUsed: 0,
        isLowSpace: false,
      };
    }

    try {
      const { usage = 0, quota = 0 } = await navigator.storage.estimate();
      const percentUsed = quota > 0 ? Math.round((usage / quota) * 100) : 0;
      return {
        supported: true,
        usageBytes: usage,
        quotaBytes: quota,
        percentUsed,
        isLowSpace: percentUsed >= 85,
      };
    } catch {
      return {
        supported: false,
        usageBytes: 0,
        quotaBytes: 0,
        percentUsed: 0,
        isLowSpace: false,
      };
    }
  },
};
