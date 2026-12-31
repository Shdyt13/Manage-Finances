import { motion } from 'framer-motion';
import { ArrowDownLeft, ArrowUpRight, Pencil, Trash2 } from 'lucide-react';
import type { Transaction } from '@/types';
import { formatDisplayDate } from '@/utils/date';
import { formatSignedIDR } from '@/utils/format';

export interface TransactionRowProps {
  transaction: Transaction;
  hideBalance: boolean;
  onEdit: (transaction: Transaction) => void;
  onDelete: (transaction: Transaction) => void;
}

export function TransactionRow({
  transaction,
  hideBalance,
  onEdit,
  onDelete,
}: TransactionRowProps) {
  const isIncome = transaction.type === 'income';

  return (
    <motion.div
      layoutId={`txn-row-${transaction.id}`}
      className="group flex items-center justify-between gap-3 rounded-xl border border-line bg-surface-elevated px-3.5 py-3 transition-colors hover:border-line-strong"
    >
      <div className="flex min-w-0 items-center gap-3">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
            isIncome ? 'bg-income-soft text-income' : 'bg-expense-soft text-expense'
          }`}
          aria-hidden="true"
        >
          {isIncome ? (
            <ArrowDownLeft className="h-4 w-4" />
          ) : (
            <ArrowUpRight className="h-4 w-4" />
          )}
        </div>

        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-ink">
            {transaction.note || 'Tanpa keterangan'}
          </p>
          <p className="mt-0.5 text-xs text-ink-muted">
            {formatDisplayDate(transaction.date)} · {isIncome ? 'Pemasukan' : 'Pengeluaran'}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <span
          className={`font-mono text-sm font-semibold tabular-nums ${
            isIncome ? 'text-income' : 'text-expense'
          }`}
        >
          {hideBalance ? 'Rp •••••' : formatSignedIDR(transaction.amount, transaction.type)}
        </span>

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => onEdit(transaction)}
            aria-label={`Edit transaksi ${transaction.note || 'Tanpa keterangan'}`}
            title="Edit"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-subtle transition-colors hover:bg-surface-subtle hover:text-ink cursor-pointer"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(transaction)}
            aria-label={`Hapus transaksi ${transaction.note || 'Tanpa keterangan'}`}
            title="Hapus"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-subtle transition-colors hover:bg-expense-soft hover:text-expense cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
