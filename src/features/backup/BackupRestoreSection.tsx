import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  History,
  KeyRound,
  Lock,
  RefreshCw,
  Upload,
} from 'lucide-react';
import { SharedDetailModal, SharedTabs } from '@/components/motion';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import type { BackupHistoryRecord } from '@/database';
import {
  backupService,
  type BackupPayload,
  type EncryptedBackupEnvelope,
  type RestoreMode,
  type RestoreResult,
} from '@/services';
import { useFinanceStore } from '@/stores/useFinanceStore';
import { formatIDR } from '@/utils/format';

const RESTORE_MODE_OPTIONS: { value: RestoreMode; label: string }[] = [
  { value: 'merge', label: 'Merge (Gabungkan)' },
  { value: 'replace', label: 'Replace (Ganti Semua)' },
];

function formatDateTimeID(iso: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function getKindLabel(kind: BackupHistoryRecord['kind']): string {
  if (kind === 'auto_snapshot') return 'Snapshot Internal';
  if (kind === 'pre_replace_snapshot') return 'Snapshot Pra-Replace';
  return 'Ekspor Manual';
}

export function BackupRestoreSection() {
  const bootstrapFinance = useFinanceStore((s) => s.bootstrap);
  const storageInfo = useFinanceStore((s) => s.storageInfo);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [history, setHistory] = useState<BackupHistoryRecord[]>([]);
  const [encryptExport, setEncryptExport] = useState(false);
  const [exportPassphrase, setExportPassphrase] = useState('');
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  // Restore workflow state
  const [pendingEnvelope, setPendingEnvelope] = useState<EncryptedBackupEnvelope | null>(null);
  const [decryptPassphrase, setDecryptPassphrase] = useState('');
  const [pendingPayload, setPendingPayload] = useState<BackupPayload | null>(null);
  const [restoreMode, setRestoreMode] = useState<RestoreMode>('merge');
  const [restoreError, setRestoreError] = useState<string | null>(null);
  const [restoreResult, setRestoreResult] = useState<RestoreResult | null>(null);

  const loadHistory = async () => {
    const rows = await backupService.listHistory();
    setHistory(rows);
  };

  useEffect(() => {
    void loadHistory();
  }, []);

  const handleExport = async () => {
    setStatusMessage(null);
    setIsBusy(true);
    try {
      const res = await backupService.createExportJson({
        passphrase: encryptExport ? exportPassphrase : undefined,
      });
      backupService.downloadFile(res.filename, res.content);
      setExportPassphrase('');
      setStatusMessage({
        type: 'success',
        text: `Backup ${res.encrypted ? 'terenkripsi AES-GCM ' : ''}berhasil diekspor (${res.transactionCount} transaksi).`,
      });
      await loadHistory();
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal mengekspor backup.',
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleCreateSnapshot = async () => {
    setStatusMessage(null);
    setIsBusy(true);
    try {
      const snap = await backupService.createManualSnapshot();
      setStatusMessage({
        type: 'success',
        text: `Snapshot internal dibuat (${snap.transactionCount} transaksi).`,
      });
      await loadHistory();
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal membuat snapshot internal.',
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleFileSelected = async (file: File | undefined) => {
    if (!file) return;
    setRestoreError(null);
    setRestoreResult(null);
    setStatusMessage(null);

    try {
      const text = await file.text();
      const inspected = backupService.inspectBackupText(text);
      if (inspected.encrypted) {
        setPendingEnvelope(inspected.envelope);
        setPendingPayload(null);
        setDecryptPassphrase('');
      } else {
        setPendingEnvelope(null);
        setPendingPayload(inspected.payload);
      }
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'File backup tidak valid.',
      });
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDecryptEnvelope = async () => {
    if (!pendingEnvelope) return;
    setRestoreError(null);
    setIsBusy(true);
    try {
      const payload = await backupService.decryptAndValidateBackup(
        pendingEnvelope,
        decryptPassphrase,
      );
      setPendingPayload(payload);
      setPendingEnvelope(null);
      setDecryptPassphrase('');
    } catch (err) {
      setRestoreError(err instanceof Error ? err.message : 'Dekripsi gagal.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleExecuteRestore = async () => {
    if (!pendingPayload) return;
    setRestoreError(null);
    setIsBusy(true);
    try {
      const result = await backupService.restoreBackup(pendingPayload, restoreMode);
      await bootstrapFinance();
      await loadHistory();
      setRestoreResult(result);
      setPendingPayload(null);
    } catch (err) {
      setRestoreError(err instanceof Error ? err.message : 'Proses restore gagal.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleRestoreFromSnapshot = (record: BackupHistoryRecord) => {
    if (!record.payload) return;
    try {
      const inspected = backupService.inspectBackupText(record.payload);
      if (!inspected.encrypted) {
        setRestoreError(null);
        setRestoreResult(null);
        setPendingEnvelope(null);
        setPendingPayload(inspected.payload);
      }
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Snapshot tidak dapat dibaca.',
      });
    }
  };

  const closeRestoreModal = () => {
    setPendingEnvelope(null);
    setPendingPayload(null);
    setDecryptPassphrase('');
    setRestoreError(null);
  };

  const recentSnapshots = history.slice(0, 5);

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Backup &amp; Restore</CardTitle>
          <CardDescription>
            Ekspor file JSON sebagai cadangan eksternal utama, atau pulihkan dengan mode Merge /
            Replace.
          </CardDescription>
        </div>
        {storageInfo?.supported && (
          <Badge variant={storageInfo.isLowSpace ? 'expense' : 'neutral'}>
            Storage {storageInfo.percentUsed}%
          </Badge>
        )}
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Opsi Enkripsi AES-GCM */}
        <div className="rounded-xl border border-line bg-surface-subtle p-3.5 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-ink-muted" />
              <div>
                <p className="text-xs font-semibold text-ink">Enkripsi Backup (AES-GCM)</p>
                <p className="text-[11px] text-ink-muted">
                  Gunakan passphrase kuat yang berbeda dari PIN aplikasi.
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={encryptExport}
              onClick={() => setEncryptExport((v) => !v)}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
                encryptExport
                  ? 'border-accent bg-accent'
                  : 'border-line-strong bg-surface-elevated'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 rounded-full transition-transform ${
                  encryptExport ? 'translate-x-5.5 bg-accent-ink' : 'translate-x-1 bg-ink-muted'
                }`}
              />
            </button>
          </div>

          {encryptExport && (
            <input
              type="password"
              value={exportPassphrase}
              onChange={(e) => setExportPassphrase(e.target.value)}
              placeholder="Passphrase minimal 8 karakter (bukan PIN)"
              aria-label="Passphrase enkripsi backup"
              className="h-9 w-full rounded-lg border border-line bg-surface-elevated px-3 text-xs text-ink placeholder:text-ink-subtle focus:border-line-strong focus:outline-none"
            />
          )}
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <Button variant="primary" size="sm" onClick={handleExport} disabled={isBusy}>
            <Download className="h-3.5 w-3.5" />
            <span>Ekspor JSON</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            disabled={isBusy}
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Restore File</span>
          </Button>

          <Button variant="secondary" size="sm" onClick={handleCreateSnapshot} disabled={isBusy}>
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Buat Snapshot</span>
          </Button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => void handleFileSelected(e.target.files?.[0])}
          />
        </div>

        {statusMessage && (
          <div
            role="status"
            className={`rounded-xl border px-3 py-2.5 text-xs ${
              statusMessage.type === 'success'
                ? 'border-income/30 bg-income-soft text-income'
                : 'border-expense/30 bg-expense-soft text-expense'
            }`}
          >
            {statusMessage.text}
          </div>
        )}

        {restoreResult && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-xl border border-income/30 bg-income-soft px-3 py-2.5 text-xs text-income"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-semibold">
                Restore ({restoreResult.mode === 'replace' ? 'Replace' : 'Merge'}) selesai
              </p>
              <p className="mt-0.5">
                Ditambahkan: {restoreResult.addedCount} · Dilewati (duplikat ID):{' '}
                {restoreResult.skippedCount} · Total transaksi sekarang: {restoreResult.totalAfter}
              </p>
            </div>
          </div>
        )}

        {/* Riwayat Snapshot & Backup */}
        <div className="border-t border-line pt-4">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink">
              <History className="h-3.5 w-3.5 text-ink-muted" />
              Riwayat Snapshot &amp; Ekspor
            </span>
            <span className="text-[11px] text-ink-subtle">Maks. 7 snapshot internal</span>
          </div>

          {recentSnapshots.length === 0 ? (
            <p className="rounded-xl border border-dashed border-line bg-surface-subtle/60 px-3 py-4 text-center text-xs text-ink-muted">
              Belum ada riwayat snapshot atau ekspor.
            </p>
          ) : (
            <div className="space-y-1.5">
              {recentSnapshots.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-line bg-surface-subtle px-3 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 font-medium text-ink">
                      <span>{getKindLabel(item.kind)}</span>
                      {item.encrypted && <Lock className="h-3 w-3 text-ink-muted" />}
                    </p>
                    <p className="text-[11px] text-ink-muted">
                      {formatDateTimeID(item.createdAt)} · {item.transactionCount} transaksi
                    </p>
                  </div>
                  {item.payload && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2 text-[11px]"
                      onClick={() => handleRestoreFromSnapshot(item)}
                    >
                      Pulihkan
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>

      {/* Modal Dekripsi & Konfirmasi Restore */}
      <SharedDetailModal
        isOpen={pendingEnvelope !== null || pendingPayload !== null}
        title={pendingEnvelope ? 'Buka Backup Terenkripsi' : 'Konfirmasi Pemulihan Data'}
        subtitle={
          pendingEnvelope
            ? 'Masukkan passphrase AES-GCM yang digunakan saat mengekspor file.'
            : 'Periksa ringkasan backup dan pilih mode pemulihan.'
        }
        onClose={closeRestoreModal}
      >
        {pendingEnvelope ? (
          <div className="space-y-4">
            <div>
              <label
                htmlFor="restore-passphrase"
                className="mb-1.5 block text-xs font-medium text-ink-muted"
              >
                Passphrase Backup
              </label>
              <input
                id="restore-passphrase"
                type="password"
                autoFocus
                value={decryptPassphrase}
                onChange={(e) => setDecryptPassphrase(e.target.value)}
                placeholder="Masukkan passphrase dekripsi"
                className="h-10 w-full rounded-xl border border-line bg-surface-subtle px-3 text-sm text-ink focus:border-line-strong focus:outline-none"
              />
            </div>

            {restoreError && (
              <p className="text-xs text-expense" role="alert">
                {restoreError}
              </p>
            )}

            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={closeRestoreModal} disabled={isBusy}>
                Batal
              </Button>
              <Button variant="primary" onClick={handleDecryptEnvelope} disabled={isBusy}>
                {isBusy ? 'Membuka...' : 'Dekripsi & Validasi'}
              </Button>
            </div>
          </div>
        ) : pendingPayload ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-line bg-surface-subtle p-3.5 text-xs">
              <div>
                <p className="text-ink-muted">Jumlah Transaksi</p>
                <p className="mt-0.5 font-mono text-sm font-semibold text-ink">
                  {pendingPayload.transactions.length}
                </p>
              </div>
              <div>
                <p className="text-ink-muted">Saldo Awal Backup</p>
                <p className="mt-0.5 font-mono text-sm font-semibold text-ink">
                  {formatIDR(pendingPayload.openingBalance)}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-ink-muted">Diekspor pada</p>
                <p className="mt-0.5 font-medium text-ink">
                  {formatDateTimeID(pendingPayload.exportedAt)} · v{pendingPayload.appVersion}
                </p>
              </div>
            </div>

            <div>
              <p className="mb-1.5 text-xs font-medium text-ink-muted">Mode Pemulihan</p>
              <SharedTabs
                layoutId="restore-mode-tabs"
                options={RESTORE_MODE_OPTIONS}
                value={restoreMode}
                onChange={setRestoreMode}
                className="w-full grid grid-cols-2"
                size="sm"
              />
              <p className="mt-2 text-[11px] leading-relaxed text-ink-muted">
                {restoreMode === 'merge'
                  ? 'Merge menggabungkan transaksi backup ke data saat ini tanpa menggandakan ID yang sudah ada.'
                  : 'Replace mengganti seluruh data lokal dengan isi backup. Snapshot keamanan otomatis dibuat terlebih dahulu.'}
              </p>
            </div>

            {restoreError && (
              <p className="text-xs text-expense" role="alert">
                {restoreError}
              </p>
            )}

            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={closeRestoreModal} disabled={isBusy}>
                Batal
              </Button>
              <Button
                variant={restoreMode === 'replace' ? 'expense' : 'primary'}
                onClick={handleExecuteRestore}
                disabled={isBusy}
              >
                {isBusy ? 'Memulihkan...' : 'Jalankan Restore'}
              </Button>
            </div>
          </div>
        ) : null}
      </SharedDetailModal>
    </Card>
  );
}
