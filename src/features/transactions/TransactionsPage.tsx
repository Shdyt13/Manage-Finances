import { useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Calendar, Plus, RotateCcw, Search } from 'lucide-react';
import { DeleteTransactionDialog, TransactionFormModal } from '@/components/forms';
import { NumberTicker, SharedTabs, TextScramble } from '@/components/motion';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { TransactionRow } from '@/features/transactions/TransactionRow';
import { financialService } from '@/services';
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
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [editingTxn, setEditingTxn] = useState<Transaction | null>(null);
  const [deletingTxn, setDeletingTxn] = useState<Transaction | null>(null);

  const hasActiveFilters = filter !== 'all' || query.trim() !== '' || startDate !== '' || endDate !== '';

  const resetFilters = () => {
    setFilter('all');
    setQuery('');
    setStartDate('');
    setEndDate('');
  };

  const filteredTransactions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return transactions.filter((txn) => {
      if (filter !== 'all' && txn.type !== filter) return false;
      if (startDate && txn.date < startDate) return false;
      if (endDate && txn.date > endDate) return false;
      if (q && !(txn.note ?? '').toLowerCase().includes(q)) return false;
      return true;
    });
  }, [transactions, filter, query, startDate, endDate]);

  const filteredSummary = useMemo(
    () => financialService.calculateSummary(filteredTransactions, 0),
    [filteredTransactions],
  );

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

      {/* Date Range Filter */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-surface-elevated p-3">
        <div className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
          <Calendar className="h-3.5 w-3.5" />
          <span>Rentang:</span>
        </div>
        <input
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          aria-label="Tanggal mulai"
          className="h-8 rounded-lg border border-line bg-surface-subtle px-2.5 text-xs text-ink tabular-nums focus:border-line-strong focus:outline-none"
        />
        <span className="text-xs text-ink-subtle">s.d.</span>
        <input
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          aria-label="Tanggal akhir"
          className="h-8 rounded-lg border border-line bg-surface-subtle px-2.5 text-xs text-ink tabular-nums focus:border-line-strong focus:outline-none"
        />
        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="ml-auto inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-ink-muted transition-colors hover:bg-surface-subtle hover:text-ink cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Filtered Summary Strip */}
      {filteredTransactions.length > 0 && (
        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-xl border border-line bg-surface-elevated px-3.5 py-2.5">
            <p className="text-[11px] text-ink-muted">Pemasukan</p>
            <p className="mt-0.5 font-mono text-sm font-semibold text-income">
              {hideBalances ? (
                <TextScramble text="Rp •••••" charset="numeric" />
              ) : (
                <NumberTicker value={filteredSummary.totalIncome} />
              )}
            </p>
          </div>
          <div className="rounded-xl border border-line bg-surface-elevated px-3.5 py-2.5">
            <p className="text-[11px] text-ink-muted">Pengeluaran</p>
            <p className="mt-0.5 font-mono text-sm font-semibold text-expense">
              {hideBalances ? (
                <TextScramble text="Rp •••••" charset="numeric" />
              ) : (
                <NumberTicker value={filteredSummary.totalExpense} />
              )}
            </p>
          </div>
          <div className="rounded-xl border border-line bg-surface-elevated px-3.5 py-2.5">
            <p className="text-[11px] text-ink-muted">Selisih</p>
            <p className="mt-0.5 font-mono text-sm font-semibold text-ink">
              {hideBalances ? (
                <TextScramble text="Rp •••••" charset="numeric" />
              ) : (
                <NumberTicker value={filteredSummary.netBalance} />
              )}
            </p>
          </div>
        </div>
      )}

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
                : 'Coba ubah filter jenis transaksi, rentang tanggal, atau kata kunci pencarian.'}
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
