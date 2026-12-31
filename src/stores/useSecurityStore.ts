import { create } from 'zustand';
import { DEFAULT_AUTO_LOCK, type StoredAutoLockConfig } from '@/database';
import { securityService } from '@/services';

interface SecurityState {
  isInitialized: boolean;
  hasPin: boolean;
  isUnlocked: boolean;
  lockedUntil: number | null;
  failedAttempts: number;
  autoLock: StoredAutoLockConfig;

  initSecurity: () => Promise<void>;
  setupPin: (pin: string) => Promise<void>;
  unlockWithPin: (pin: string) => Promise<{ ok: boolean; error?: string }>;
  lockSession: () => void;
  updateAutoLock: (config: StoredAutoLockConfig) => Promise<void>;
  resetAllData: () => Promise<void>;
}

export const useSecurityStore = create<SecurityState>((set, get) => ({
  isInitialized: false,
  hasPin: false,
  isUnlocked: false,
  lockedUntil: null,
  failedAttempts: 0,
  autoLock: { ...DEFAULT_AUTO_LOCK },

  initSecurity: async () => {
    const [hasPin, lockout, autoLock] = await Promise.all([
      securityService.hasPinConfigured(),
      securityService.getLockoutState(),
      securityService.getAutoLockConfig(),
    ]);

    set({
      isInitialized: true,
      hasPin,
      isUnlocked: false,
      lockedUntil: lockout.lockedUntil,
      failedAttempts: lockout.failedAttempts,
      autoLock,
    });
  },

  setupPin: async (pin) => {
    await securityService.setupPin(pin);
    set({
      hasPin: true,
      isUnlocked: true,
      lockedUntil: null,
      failedAttempts: 0,
    });
  },

  unlockWithPin: async (pin) => {
    const res = await securityService.verifyPin(pin);
    if (res.ok) {
      set({
        isUnlocked: true,
        lockedUntil: null,
        failedAttempts: 0,
      });
      return { ok: true };
    }

    const lockout = await securityService.getLockoutState();
    set({
      lockedUntil: lockout.lockedUntil,
      failedAttempts: res.failedAttempts,
    });
    return { ok: false, error: res.error };
  },

  lockSession: () => {
    if (get().hasPin) {
      set({ isUnlocked: false });
    }
  },

  updateAutoLock: async (config) => {
    await securityService.setAutoLockConfig(config);
    set({ autoLock: config });
  },

  resetAllData: async () => {
    await securityService.resetApplicationData();
    set({
      hasPin: false,
      isUnlocked: false,
      lockedUntil: null,
      failedAttempts: 0,
      autoLock: { ...DEFAULT_AUTO_LOCK },
    });
  },
}));
