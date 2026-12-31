import { z } from 'zod';
import {
  APP_VERSION,
  backupRepository,
  db,
  settingsRepository,
  transactionRepository,
  type BackupHistoryRecord,
} from '@/database';
import type { Transaction } from '@/types';
import { getLocalDateString } from '@/utils/date';
import { isValidLocalDate } from '@/utils/validation';

const MAX_AUTO_SNAPSHOTS = 7;
const MAX_PRE_REPLACE_SNAPSHOTS = 3;
const AES_PBKDF2_ITERATIONS = 150_000;

const backupTransactionSchema = z.object({
  id: z.string().min(1),
  date: z.string().refine(isValidLocalDate, 'Tanggal transaksi tidak valid'),
  type: z.enum(['income', 'expense']),
  amount: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
  note: z.string().max(240).optional(),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});

export const backupPayloadSchema = z.object({
  format: z.literal('manage-finances-backup'),
  schemaVersion: z.literal(1),
  appVersion: z.string().min(1),
  exportedAt: z.string().min(1),
  openingBalance: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
  transactions: z.array(backupTransactionSchema),
});

export type BackupPayload = z.infer<typeof backupPayloadSchema>;

const encryptedEnvelopeSchema = z.object({
  format: z.literal('manage-finances-backup'),
  schemaVersion: z.literal(1),
  encrypted: z.literal(true),
  algorithm: z.literal('AES-GCM'),
  kdf: z.literal('PBKDF2'),
  iterations: z.number().int().positive(),
  salt: z.string().min(1),
  iv: z.string().min(1),
  ciphertext: z.string().min(1),
});

export type EncryptedBackupEnvelope = z.infer<typeof encryptedEnvelopeSchema>;

export type RestoreMode = 'replace' | 'merge';

export interface RestoreResult {
  mode: RestoreMode;
  addedCount: number;
  skippedCount: number;
  totalAfter: number;
}

export type BackupInspectResult =
  | { encrypted: false; payload: BackupPayload }
  | { encrypted: true; envelope: EncryptedBackupEnvelope };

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

async function deriveAesKey(
  passphrase: string,
  salt: Uint8Array,
  iterations: number,
  usage: KeyUsage[],
): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const baseKey = await crypto.subtle.importKey(
    'raw',
    encoder.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey'],
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: new Uint8Array(salt).buffer as ArrayBuffer,
      iterations,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    usage,
  );
}

function generateBackupId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

async function buildCurrentPayload(): Promise<BackupPayload> {
  const [transactions, settings] = await Promise.all([
    transactionRepository.findAll(),
    settingsRepository.getAll(),
  ]);

  return {
    format: 'manage-finances-backup',
    schemaVersion: 1,
    appVersion: APP_VERSION,
    exportedAt: new Date().toISOString(),
    openingBalance: settings.openingBalance,
    transactions,
  };
}

export const backupService = {
  async listHistory(): Promise<BackupHistoryRecord[]> {
    return backupRepository.listAll();
  },

  /**
   * Membuat snapshot internal otomatis jika belum ada snapshot hari ini
   * dan sudah terdapat minimal 1 transaksi atau saldo awal.
   */
  async runAutoSnapshotIfNeeded(): Promise<BackupHistoryRecord | null> {
    const payload = await buildCurrentPayload();
    if (payload.transactions.length === 0 && payload.openingBalance === 0) {
      return null;
    }

    const latest = await backupRepository.getLatestByKind('auto_snapshot');
    const todayStr = getLocalDateString();
    if (latest && latest.createdAt.slice(0, 10) === todayStr) {
      return null;
    }

    const record: BackupHistoryRecord = {
      id: generateBackupId('snap'),
      kind: 'auto_snapshot',
      createdAt: payload.exportedAt,
      transactionCount: payload.transactions.length,
      payload: JSON.stringify(payload),
      encrypted: false,
    };

    await backupRepository.add(record);
    await backupRepository.pruneByKind('auto_snapshot', MAX_AUTO_SNAPSHOTS);
    return record;
  },

  async createManualSnapshot(): Promise<BackupHistoryRecord> {
    const payload = await buildCurrentPayload();
    const record: BackupHistoryRecord = {
      id: generateBackupId('snap'),
      kind: 'auto_snapshot',
      createdAt: payload.exportedAt,
      transactionCount: payload.transactions.length,
      payload: JSON.stringify(payload),
      encrypted: false,
    };

    await backupRepository.add(record);
    await backupRepository.pruneByKind('auto_snapshot', MAX_AUTO_SNAPSHOTS);
    return record;
  },

  async createExportJson(options?: { passphrase?: string }): Promise<{
    filename: string;
    content: string;
    transactionCount: number;
    encrypted: boolean;
  }> {
    const payload = await buildCurrentPayload();
    const dateTag = getLocalDateString();
    const passphrase = options?.passphrase?.trim() ?? '';

    let content: string;
    let encrypted = false;

    if (passphrase.length > 0) {
      if (passphrase.length < 8) {
        throw new Error('Passphrase enkripsi backup minimal 8 karakter.');
      }

      const salt = crypto.getRandomValues(new Uint8Array(16));
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const key = await deriveAesKey(passphrase, salt, AES_PBKDF2_ITERATIONS, ['encrypt']);
      const plainBytes = new TextEncoder().encode(JSON.stringify(payload));
      const cipherBuffer = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv: new Uint8Array(iv).buffer as ArrayBuffer },
        key,
        plainBytes,
      );

      const envelope: EncryptedBackupEnvelope = {
        format: 'manage-finances-backup',
        schemaVersion: 1,
        encrypted: true,
        algorithm: 'AES-GCM',
        kdf: 'PBKDF2',
        iterations: AES_PBKDF2_ITERATIONS,
        salt: bytesToBase64(salt),
        iv: bytesToBase64(iv),
        ciphertext: bytesToBase64(new Uint8Array(cipherBuffer)),
      };

      content = JSON.stringify(envelope, null, 2);
      encrypted = true;
    } else {
      content = JSON.stringify(payload, null, 2);
    }

    await backupRepository.add({
      id: generateBackupId('exp'),
      kind: 'manual_export',
      createdAt: payload.exportedAt,
      transactionCount: payload.transactions.length,
      encrypted,
    });

    const filename = encrypted
      ? `manage-finances-backup-${dateTag}-encrypted.json`
      : `manage-finances-backup-${dateTag}.json`;

    return {
      filename,
      content,
      transactionCount: payload.transactions.length,
      encrypted,
    };
  },

  downloadFile(filename: string, content: string): void {
    const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  },

  inspectBackupText(rawText: string): BackupInspectResult {
    let parsed: unknown;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      throw new Error('File tidak valid: format JSON rusak atau tidak dapat dibaca.');
    }

    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'encrypted' in parsed &&
      (parsed as { encrypted?: unknown }).encrypted === true
    ) {
      const envResult = encryptedEnvelopeSchema.safeParse(parsed);
      if (!envResult.success) {
        throw new Error('Struktur file backup terenkripsi tidak kompatibel.');
      }
      return { encrypted: true, envelope: envResult.data };
    }

    const plainResult = backupPayloadSchema.safeParse(parsed);
    if (!plainResult.success) {
      throw new Error('Struktur atau versi file backup tidak valid.');
    }

    return { encrypted: false, payload: plainResult.data };
  },

  async decryptAndValidateBackup(
    envelope: EncryptedBackupEnvelope,
    passphrase: string,
  ): Promise<BackupPayload> {
    if (!passphrase.trim()) {
      throw new Error('Masukkan passphrase untuk membuka backup terenkripsi.');
    }

    try {
      const salt = base64ToBytes(envelope.salt);
      const iv = base64ToBytes(envelope.iv);
      const ciphertext = base64ToBytes(envelope.ciphertext);
      const key = await deriveAesKey(passphrase, salt, envelope.iterations, ['decrypt']);

      const plainBuffer = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: new Uint8Array(iv).buffer as ArrayBuffer },
        key,
        new Uint8Array(ciphertext).buffer as ArrayBuffer,
      );

      const decodedText = new TextDecoder().decode(plainBuffer);
      const parsed = JSON.parse(decodedText);
      const validated = backupPayloadSchema.safeParse(parsed);
      if (!validated.success) {
        throw new Error('Isi backup setelah dekripsi tidak valid.');
      }
      return validated.data;
    } catch (err) {
      if (err instanceof Error && err.message.includes('tidak valid')) {
        throw err;
      }
      throw new Error('Gagal mendekripsi backup. Pastikan passphrase yang dimasukkan benar.');
    }
  },

  async restoreBackup(payload: BackupPayload, mode: RestoreMode): Promise<RestoreResult> {
    // Validasi ulang sebelum masuk transaksi DB
    const validated = backupPayloadSchema.parse(payload);

    if (mode === 'replace') {
      // PRD 5.7: Sistem membuat snapshot sebelum proses Replace
      const prePayload = await buildCurrentPayload();
      await backupRepository.add({
        id: generateBackupId('prerep'),
        kind: 'pre_replace_snapshot',
        createdAt: new Date().toISOString(),
        transactionCount: prePayload.transactions.length,
        payload: JSON.stringify(prePayload),
        encrypted: false,
      });
      await backupRepository.pruneByKind('pre_replace_snapshot', MAX_PRE_REPLACE_SNAPSHOTS);

      await db.transaction('rw', [db.transactions, db.settings], async () => {
        await db.transactions.clear();
        if (validated.transactions.length > 0) {
          await db.transactions.bulkAdd(validated.transactions);
        }
        const now = new Date().toISOString();
        await db.settings.bulkPut([
          { key: 'openingBalance', value: validated.openingBalance, updatedAt: now },
          { key: 'openingBalanceConfigured', value: true, updatedAt: now },
        ]);
      });

      return {
        mode: 'replace',
        addedCount: validated.transactions.length,
        skippedCount: 0,
        totalAfter: validated.transactions.length,
      };
    }

    // Mode Merge: gabungkan tanpa menduplikasi ID transaksi
    let addedCount = 0;
    let skippedCount = 0;

    await db.transaction('rw', [db.transactions], async () => {
      const existingIds = new Set(await db.transactions.toCollection().primaryKeys());
      const toInsert: Transaction[] = [];

      for (const txn of validated.transactions) {
        if (existingIds.has(txn.id)) {
          skippedCount += 1;
        } else {
          existingIds.add(txn.id);
          toInsert.push(txn);
        }
      }

      if (toInsert.length > 0) {
        await db.transactions.bulkAdd(toInsert);
      }
      addedCount = toInsert.length;
    });

    const totalAfter = await transactionRepository.count();

    return {
      mode: 'merge',
      addedCount,
      skippedCount,
      totalAfter,
    };
  },
};
