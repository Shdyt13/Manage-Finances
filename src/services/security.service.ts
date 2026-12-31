import {
  securityRepository,
  type StoredAutoLockConfig,
  type StoredLockoutState,
} from '@/database';

const PBKDF2_ITERATIONS = 120_000;
const PIN_REGEX = /^\d{6,12}$/;

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function derivePinHash(
  pin: string,
  salt: Uint8Array,
  iterations: number,
): Promise<Uint8Array> {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(pin),
    'PBKDF2',
    false,
    ['deriveBits'],
  );

  const saltBuffer = new Uint8Array(salt).buffer as ArrayBuffer;
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBuffer,
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    256,
  );

  return new Uint8Array(bits);
}

function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

function calculateBackoffMs(failedAttempts: number): number {
  if (failedAttempts < 3) return 0;
  // 3 gagal -> 15s, 4 gagal -> 30s, 5 gagal -> 60s, 6+ -> 120s (maks 5 menit)
  const seconds = Math.min(15 * 2 ** (failedAttempts - 3), 300);
  return seconds * 1000;
}

export interface VerifyPinResult {
  ok: boolean;
  lockedRemainingMs: number;
  failedAttempts: number;
  error?: string;
}

export const securityService = {
  validatePinFormat(pin: string): string | null {
    if (!PIN_REGEX.test(pin)) {
      return 'PIN harus terdiri dari 6 hingga 12 digit angka.';
    }
    return null;
  },

  async hasPinConfigured(): Promise<boolean> {
    const cfg = await securityRepository.getPinConfig();
    return cfg !== null;
  },

  async getLockoutState(): Promise<StoredLockoutState> {
    return securityRepository.getLockoutState();
  },

  async getAutoLockConfig(): Promise<StoredAutoLockConfig> {
    return securityRepository.getAutoLockConfig();
  },

  async setAutoLockConfig(config: StoredAutoLockConfig): Promise<void> {
    await securityRepository.setAutoLockConfig(config);
  },

  async setupPin(pin: string): Promise<void> {
    const formatError = this.validatePinFormat(pin);
    if (formatError) throw new Error(formatError);

    const salt = crypto.getRandomValues(new Uint8Array(16));
    const hash = await derivePinHash(pin, salt, PBKDF2_ITERATIONS);
    const now = new Date().toISOString();

    await securityRepository.setPinConfig({
      hashBase64: bytesToBase64(hash),
      saltBase64: bytesToBase64(salt),
      iterations: PBKDF2_ITERATIONS,
      createdAt: now,
      updatedAt: now,
    });
    await securityRepository.setLockoutState({ failedAttempts: 0, lockedUntil: null });
  },

  async verifyPin(pin: string): Promise<VerifyPinResult> {
    const now = Date.now();
    const lockout = await securityRepository.getLockoutState();

    if (lockout.lockedUntil && lockout.lockedUntil > now) {
      return {
        ok: false,
        lockedRemainingMs: lockout.lockedUntil - now,
        failedAttempts: lockout.failedAttempts,
        error: 'Terlalu banyak percobaan gagal. Tunggu hingga jeda selesai.',
      };
    }

    const cfg = await securityRepository.getPinConfig();
    if (!cfg) {
      return {
        ok: false,
        lockedRemainingMs: 0,
        failedAttempts: 0,
        error: 'PIN belum dikonfigurasi.',
      };
    }

    const salt = base64ToBytes(cfg.saltBase64);
    const expectedHash = base64ToBytes(cfg.hashBase64);
    const actualHash = await derivePinHash(pin, salt, cfg.iterations);

    if (constantTimeEqual(actualHash, expectedHash)) {
      await securityRepository.setLockoutState({ failedAttempts: 0, lockedUntil: null });
      return { ok: true, lockedRemainingMs: 0, failedAttempts: 0 };
    }

    const nextAttempts = lockout.failedAttempts + 1;
    const backoffMs = calculateBackoffMs(nextAttempts);
    const lockedUntil = backoffMs > 0 ? now + backoffMs : null;

    await securityRepository.setLockoutState({
      failedAttempts: nextAttempts,
      lockedUntil,
    });

    return {
      ok: false,
      lockedRemainingMs: backoffMs,
      failedAttempts: nextAttempts,
      error:
        backoffMs > 0
          ? `PIN salah (${nextAttempts}x). Coba lagi dalam ${Math.ceil(backoffMs / 1000)} detik.`
          : `PIN salah. Percobaan ke-${nextAttempts}.`,
    };
  },

  async changePin(currentPin: string, newPin: string): Promise<void> {
    const verified = await this.verifyPin(currentPin);
    if (!verified.ok) {
      throw new Error(verified.error ?? 'PIN lama tidak sesuai.');
    }
    await this.setupPin(newPin);
  },

  /**
   * Prosedur recovery jika PIN terlupakan pada arsitektur Local-First tanpa server:
   * Menghapus seluruh data lokal (transaksi, pengaturan, PIN) agar pengguna dapat
   * memulai ulang dan memulihkan dari file backup eksternal.
   */
  async resetApplicationData(): Promise<void> {
    await securityRepository.wipeAllLocalData();
  },
};
