import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { backupRepository, securityRepository } from '@/database';
import { backupService, financialService, reportService, securityService } from '@/services';
import { useFinanceStore } from '@/stores/useFinanceStore';
import { useSecurityStore } from '@/stores/useSecurityStore';
import { getLocalDateString } from '@/utils/date';

describe('E2E User Journey: Full Application Acceptance Flow', () => {
  beforeEach(async () => {
    await securityRepository.wipeAllLocalData();
    useSecurityStore.setState({
      isInitialized: false,
      hasPin: false,
      isUnlocked: false,
      lockedUntil: null,
      failedAttempts: 0,
    });
    useFinanceStore.setState({
      transactions: [],
      openingBalance: 0,
      openingBalanceConfigured: false,
      isLoaded: false,
      isLoading: false,
      isSaving: false,
      error: null,
      storageInfo: null,
    });
  });

  it('completes full user lifecycle: PIN setup -> Saldo Awal -> CRUD -> 6 Reports -> Backup/Restore -> Lock/Unlock', async () => {
    const today = getLocalDateString();

    // 1. Setup PIN Awal (validasi < 6 digit ditolak, 6 digit berhasil)
    await useSecurityStore.getState().initSecurity();
    expect(useSecurityStore.getState().hasPin).toBe(false);
    expect(securityService.validatePinFormat('123')).not.toBeNull();

    await useSecurityStore.getState().setupPin('123456');
    expect(useSecurityStore.getState().hasPin).toBe(true);
    expect(useSecurityStore.getState().isUnlocked).toBe(true);

    // 2. Bootstrap & Atur Saldo Awal Rp 500.000
    await useFinanceStore.getState().bootstrap();
    await useFinanceStore.getState().saveOpeningBalance(500_000);
    expect(useFinanceStore.getState().openingBalance).toBe(500_000);
    expect(useFinanceStore.getState().openingBalanceConfigured).toBe(true);

    // 3. Tambah Pemasukan Rp 1.500.000 ("Gaji proyek") & Pengeluaran Rp 75.000 (tanpa keterangan)
    const incomeTxn = await useFinanceStore.getState().addTransaction({
      type: 'income',
      amount: 1_500_000,
      date: today,
      note: 'Gaji proyek',
    });
    const expenseTxn = await useFinanceStore.getState().addTransaction({
      type: 'expense',
      amount: 75_000,
      date: today,
      note: '',
    });

    expect(expenseTxn.note).toBeUndefined();
    let txns = useFinanceStore.getState().transactions;
    expect(txns).toHaveLength(2);

    let summary = financialService.calculateSummary(
      txns,
      useFinanceStore.getState().openingBalance,
    );
    expect(summary.totalIncome).toBe(1_500_000);
    expect(summary.totalExpense).toBe(75_000);
    expect(summary.netBalance).toBe(1_425_000);
    expect(summary.closingBalance).toBe(1_925_000);

    // 4. Edit Pemasukan menjadi Rp 1.600.000 & Hapus Pengeluaran Rp 75.000
    await useFinanceStore.getState().updateTransaction(incomeTxn.id, {
      type: 'income',
      amount: 1_600_000,
      date: today,
      note: 'Gaji proyek',
    });
    await useFinanceStore.getState().deleteTransaction(expenseTxn.id);

    txns = useFinanceStore.getState().transactions;
    expect(txns).toHaveLength(1);
    summary = financialService.calculateSummary(txns, useFinanceStore.getState().openingBalance);
    expect(summary.closingBalance).toBe(2_100_000);

    // 5. Verifikasi seluruh 6 jenis laporan + drill-down transaksi
    const periods = ['daily', 'weekly', 'monthly', 'yearly', 'five-yearly', 'custom'] as const;
    for (const period of periods) {
      const rep = reportService.generateReport(txns, period, {
        startDate: today,
        endDate: today,
      });
      expect(rep.totals.totalIncome).toBe(1_600_000);
      expect(rep.totals.transactionCount).toBe(1);
      const matchingRow = rep.rows.find((r) => r.transactionCount > 0);
      expect(matchingRow?.transactions[0].note).toBe('Gaji proyek');
    }

    // 6. Snapshot internal + Ekspor JSON + Restore Merge & Replace
    const snap = await backupService.createManualSnapshot();
    expect(snap.transactionCount).toBe(1);
    const exported = await backupService.createExportJson({ passphrase: 'KunciRahasia2026!' });
    const inspected = backupService.inspectBackupText(exported.content);
    expect(inspected.encrypted).toBe(true);
    if (!inspected.encrypted) throw new Error('Expected encrypted backup');
    const decrypted = await backupService.decryptAndValidateBackup(
      inspected.envelope,
      'KunciRahasia2026!',
    );
    const mergeRes = await backupService.restoreBackup(decrypted, 'merge');
    expect(mergeRes.skippedCount).toBe(1);
    expect(mergeRes.totalAfter).toBe(1);

    const replaceRes = await backupService.restoreBackup(decrypted, 'replace');
    expect(replaceRes.totalAfter).toBe(1);
    const history = await backupRepository.listAll();
    expect(history.some((h) => h.kind === 'pre_replace_snapshot')).toBe(true);

    // 7. Kunci Aplikasi -> Uji PIN Salah Ditolak -> Uji PIN Benar Membuka & Data Utuh
    useSecurityStore.getState().lockSession();
    expect(useSecurityStore.getState().isUnlocked).toBe(false);

    const wrongRes = await useSecurityStore.getState().unlockWithPin('999999');
    expect(wrongRes.ok).toBe(false);
    expect(useSecurityStore.getState().isUnlocked).toBe(false);

    const okRes = await useSecurityStore.getState().unlockWithPin('123456');
    expect(okRes.ok).toBe(true);
    expect(useSecurityStore.getState().isUnlocked).toBe(true);

    await useFinanceStore.getState().bootstrap();
    expect(useFinanceStore.getState().transactions).toHaveLength(1);
    expect(useFinanceStore.getState().transactions[0].amount).toBe(1_600_000);
    expect(useFinanceStore.getState().openingBalance).toBe(500_000);
  });
});
