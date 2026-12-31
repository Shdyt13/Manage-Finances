import { SharedDetailModal } from '@/components/motion';
import { Button } from '@/components/ui/Button';
import { useFinanceStore } from '@/stores/useFinanceStore';
import type { Transaction } from '@/types';
import { formatDisplayDate } from '@/utils/date';
import { formatSignedIDR } from '@/utils/format';

export interface DeleteTransactionDialogProps {
  transaction: Transaction | null;
  onClose: () => void;
}

export function DeleteTransactionDialog({
  transaction,
  onClose,
}: DeleteTransactionDialogProps) {
  const deleteTransaction = useFinanceStore((s) => s.deleteTransaction);
  const isSaving = useFinanceStore((s) => s.isSaving);

  const handleConfirm = async () => {
    if (!transaction) return;
    await deleteTransaction(transaction.id);
    onClose();
  };

  return (
    <SharedDetailModal
      isOpen={transaction !== null}
      title="Hapus Transaksi?"
      subtitle="Tindakan ini akan memperbarui saldo berjalan dan laporan secara otomatis."
      onClose={onClose}
    >
      {transaction && (
        <div className="space-y-4">
          <div className="rounded-xl border border-line bg-surface-subtle p-3.5 text-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium text-ink">
                {transaction.note || 'Tanpa keterangan'}
              </span>
              <span
                className={`font-mono font-semibold tabular-nums ${
                  transaction.type === 'income' ? 'text-income' : 'text-expense'
                }`}
              >
                {formatSignedIDR(transaction.amount, transaction.type)}
              </span>
            </div>
            <p className="mt-1 text-xs text-ink-muted">
              {formatDisplayDate(transaction.date)} ·{' '}
              {transaction.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}
            </p>
          </div>

          <div className="flex items-center justify-end gap-2">
            <Button type="button" variant="ghost" onClick={onClose} disabled={isSaving}>
              Batal
            </Button>
            <Button
              type="button"
              variant="expense"
              onClick={handleConfirm}
              disabled={isSaving}
            >
              {isSaving ? 'Menghapus...' : 'Ya, Hapus'}
            </Button>
          </div>
        </div>
      )}
    </SharedDetailModal>
  );
}
