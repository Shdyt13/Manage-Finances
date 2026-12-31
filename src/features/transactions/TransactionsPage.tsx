import { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Search } from 'lucide-react';
import { SharedTabs } from '@/components/motion';
import { Card, CardContent } from '@/components/ui/Card';

type FilterType = 'all' | 'income' | 'expense';

const FILTER_OPTIONS: { value: FilterType; label: string }[] = [
  { value: 'all', label: 'Semua' },
  { value: 'income', label: 'Pemasukan' },
  { value: 'expense', label: 'Pengeluaran' },
];

export function TransactionsPage() {
  const [filter, setFilter] = useState<FilterType>('all');
  const [query, setQuery] = useState('');

  return (
    <div className="space-y-5">
      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SharedTabs
          layoutId="transactions-filter-tabs"
          options={FILTER_OPTIONS}
          value={filter}
          onChange={setFilter}
        />

        <div className="relative w-full sm:w-64">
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
      </div>

      {/* Empty State */}
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-14 text-center">
          <div className="flex items-center gap-1.5 rounded-xl border border-line bg-surface-subtle p-2.5">
            <ArrowDownLeft className="h-4 w-4 text-income" />
            <ArrowUpRight className="h-4 w-4 text-expense" />
          </div>
          <h2 className="mt-4 text-sm font-semibold text-ink">Riwayat transaksi masih kosong</h2>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-ink-muted">
            Daftar transaksi, filter rentang tanggal, pencarian keterangan, serta edit &amp; hapus
            akan aktif setelah database lokal IndexedDB selesai di Phase 2.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
