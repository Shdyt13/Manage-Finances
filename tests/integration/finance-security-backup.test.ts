import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { backupRepository, db, securityRepository } from '@/database';
import { backupService, securityService, storageService, transactionService } from '@/services';

describe('Integration: IndexedDB CRUD, PBKDF2 PIN, and Backup/Restore', () => {
  beforeEach(async () => {
    await securityRepository.wipeAllLocalData();
    await storageService.initialize();
  });

  it('creates, updates, and deletes transactions in IndexedDB', async () => {
    const created = await transactionService.create({
      type: 'income',
      amount: 150_000,
      date: '2026-12-30',
      note: '  Freelance  ',
    });

    expect(created.note).toBe('Freelance');
    expect((await transactionService.listAll()).length).toBe(1);

    const updated = await transactionService.update(created.id, {
      type: 'income',
      amount: 200_000,
      date: '2026-12-30',
      note: '',
    });

    expect(updated.amount).toBe(200_000);
    expect(updated.note).toBeUndefined();

    await transactionService.remove(created.id);
    expect((await transactionService.listAll()).length).toBe(0);
  });

  it('verifies PIN with PBKDF2, stores non-plaintext hash, and applies lockout backoff', async () => {
    await securityService.setupPin('123456');
    const stored = await securityRepository.getPinConfig();
    expect(stored).not.toBeNull();
    expect(stored?.hashBase64).not.toContain('123456');

    // 3 percobaan salah memicu jeda/backoff
    await securityService.verifyPin('000000');
    await securityService.verifyPin('111111');
    const thirdFail = await securityService.verifyPin('222222');
    expect(thirdFail.ok).toBe(false);
    expect(thirdFail.lockedRemainingMs).toBeGreaterThan(0);

    // Reset lockout manual di DB agar bisa uji unlock sukses
    await securityRepository.setLockoutState({ failedAttempts: 0, lockedUntil: null });
    const success = await securityService.verifyPin('123456');
    expect(success.ok).toBe(true);
  });

  it('exports AES-GCM encrypted backup, validates, merges without duplicates, and snapshots before Replace', async () => {
    await storageService.setOpeningBalance(500_000);
    const t1 = await transactionService.create({
      type: 'expense',
      amount: 50_000,
      date: '2026-12-29',
      note: 'Kopi',
    });

    // Ekspor terenkripsi AES-GCM
    const exported = await backupService.createExportJson({
      passphrase: 'PassphraseKuat2026!',
    });
    expect(exported.encrypted).toBe(true);

    const inspected = backupService.inspectBackupText(exported.content);
    expect(inspected.encrypted).toBe(true);
    if (!inspected.encrypted) throw new Error('Expected encrypted envelope');

    // Passphrase salah harus ditolak
    await expect(
      backupService.decryptAndValidateBackup(inspected.envelope, 'salah-banget'),
    ).rejects.toThrow();

    // Passphrase benar menghasilkan payload tervalidasi
    const payload = await backupService.decryptAndValidateBackup(
      inspected.envelope,
      'PassphraseKuat2026!',
    );
    expect(payload.transactions).toHaveLength(1);
    expect(payload.openingBalance).toBe(500_000);

    // Mode Merge tidak menduplikasi ID t1
    const mergeRes = await backupService.restoreBackup(payload, 'merge');
    expect(mergeRes.addedCount).toBe(0);
    expect(mergeRes.skippedCount).toBe(1);

    // Tambah transaksi baru lalu jalankan Replace -> harus membuat pre_replace_snapshot
    await transactionService.create({
      type: 'income',
      amount: 900_000,
      date: '2026-12-31',
      note: 'Tambahan lokal',
    });
    expect(await db.transactions.count()).toBe(2);

    const replaceRes = await backupService.restoreBackup(payload, 'replace');
    expect(replaceRes.totalAfter).toBe(1);
    expect((await transactionService.getById(t1.id))?.amount).toBe(50_000);

    const history = await backupRepository.listAll();
    expect(history.some((h) => h.kind === 'pre_replace_snapshot')).toBe(true);
  });
});
