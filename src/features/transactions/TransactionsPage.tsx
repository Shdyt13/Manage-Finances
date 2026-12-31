import { useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Plus, Search } from 'lucide-react';
import { DeleteTransactionDialog, TransactionFormModal } from '@/components/forms';
import { SharedTabs } from '@/components/motion';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { TransactionRow } from '@/features/transactions/TransactionRow';
import { useFinanceStore } from '@/stores/useFinanceStore';
import { usePreferencesStore } from '@/stores/usePreferencesStore';
import type { Transaction } from '@/types';

type FilterType = 'all' | 'income' | 'expense';

const FILTER_OPTIONS: { value: FilterType; label: string }[] = [
  { value: 'all', label: 'Semua' },
  { value: 'income', label: 'Pemasukan' },
  { value: 'expense', label: 'Pengeluaran' },
];

export function TransactionsPage() {
  const transactions = useFinanceStore((s) => s.transactions);
  const hideBalances = usePreferencesStore((s) => s.hideBalances);

  const [filter, setFilter] = useState<FilterType>('all');
  const [query, setQuery] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [editingTxn, setEditingTxn] = useState<Transaction | null>(null);
  const [deletingTxn, setDeletingTxn] = useState<Transaction | null>(null);

  const filteredTransactions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return transactions.filter((txn) => {
      if (filter !== 'all' && txn.type !== filter) return false;
      if (q && !(txn.note ?? '').toLowerCase().includes(q)) return false;
      return true;
    });
  }, [transactions, filter, query]);

  return (
    <div className="space-y-5">
      {/* Top Action & Filter Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SharedTabs
          layoutId="transactions-filter-tabs"
          options={FILTER_OPTIONS}
          value={filter}
          onChange={setFilter}
        />

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-60 sm:flex-none">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari keterangan..."
              aria-label="Cari keterangan transaksi"
              className="h-10 w-full rounded-xl border border-line bg-surface-elevated pr-3 pl-9 text-sm text-ink placeholder:text-ink-subtle focus:border-line-strong focus:outline-none"
            />
          </div>
          <Button variant="primary" size="md" onClick={() => setIsCreating(true)}>
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Tambah</span>
          </Button>
        </div>
      </div>

      {/* Transaction List / Empty State */}
      {filteredTransactions.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-14 text-center">
            <div className="flex items-center gap-1.5 rounded-xl border border-line bg-surface-subtle p-2.5">
              <ArrowDownLeft className="h-4 w-4 text-income" />
              <ArrowUpRight className="h-4 w-4 text-expense" />
            </div>
            <h2 className="mt-4 text-sm font-semibold text-ink">
              {transactions.length === 0
                ? 'Belum ada transaksi tersimpan'
                : 'Tidak ada transaksi yang cocok'}
            </h2>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-ink-muted">
              {transactions.length === 0
                ? 'Catat pemasukan atau pengeluaran pertama Anda. Data tersimpan otomatis di IndexedDB perangkat.'
                : 'Coba ubah filter jenis transaksi atau kata kunci pencarian Anda.'}
            </p>
            {transactions.length === 0 && (
              <Button className="mt-4" size="sm" onClick={() => setIsCreating(true)}>
                <Plus className="h-4 w-4" />
                Catat Transaksi
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          <p className="text-xs text-ink-muted">
            Menampilkan <span className="font-medium text-ink">{filteredTransactions.length}</span>{' '}
            transaksi
          </p>
          {filteredTransactions.map((txn) => (
            <TransactionRow
              key={txn.id}
              transaction={txn}
              hideBalance={hideBalances}
              onEdit={setEditingTxn}
              onDelete={setDeletingTxn}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      <TransactionFormModal
        isOpen={isCreating}
        mode="create"
        onClose={() => setIsCreating(false)}
      />

      <TransactionFormModal
        isOpen={editingTxn !== null}
        mode="edit"
        transaction={editingTxn}
        layoutId={editingTxn ? `txn-row-${editingTxn.id}` : undefined}
        onClose={() => setEditingTxn(null)}
      />

      <DeleteTransactionDialog
        transaction={deletingTxn}
        onClose={() => setDeletingTxn(null)}
      />
    </div>
  );
}
