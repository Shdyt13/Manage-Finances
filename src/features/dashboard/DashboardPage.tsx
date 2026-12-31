import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Calendar,
  Plus,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  NumberTicker,
  SharedDetailModal,
  SharedTabs,
  StackingCardItem,
  StackingCards,
  TextScramble,
} from '@/components/motion';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { usePreferencesStore } from '@/stores/usePreferencesStore';
import { formatIDR } from '@/utils/format';

type SummaryRange = 'today' | 'week' | 'month';

const RANGE_OPTIONS: { value: SummaryRange; label: string }[] = [
  { value: 'today', label: 'Hari Ini' },
  { value: 'week', label: 'Minggu Ini' },
  { value: 'month', label: 'Bulan Ini' },
];

const RANGE_LABELS: Record<SummaryRange, string> = {
  today: '31 Desember 2026',
  week: 'Minggu ISO 53 · 2026',
  month: 'Desember 2026',
};

export function DashboardPage() {
  const hideBalances = usePreferencesStore((s) => s.hideBalances);
  const [range, setRange] = useState<SummaryRange>('month');
  const [activeModal, setActiveModal] = useState<'income' | 'expense' | null>(null);

  // Baseline kosong Phase 1 (data riil IndexedDB dihubungkan di Phase 2)
  const openingBalance = 0;
  const totalIncome = 0;
  const totalExpense = 0;
  const netBalance = totalIncome - totalExpense;
  const closingBalance = openingBalance + netBalance;

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium text-ink-subtle">Periode Ringkasan</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-sm font-medium text-ink">
            <Calendar className="h-3.5 w-3.5 text-ink-muted" />
            <TextScramble text={RANGE_LABELS[range]} charset="alphanumeric" durationMs={220} />
          </p>
        </div>
        <SharedTabs
          layoutId="dashboard-period-tabs"
          options={RANGE_OPTIONS}
          value={range}
          onChange={setRange}
          size="sm"
        />
      </div>

      {/* Stacking Cards untuk Ringkasan Utama */}
      <StackingCards>
        {/* Card 1: Saldo Berjalan & Quick Actions */}
        <StackingCardItem index={0} className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                <Wallet className="h-3.5 w-3.5" />
                Saldo Berjalan
              </span>
              <div className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                {hideBalances ? (
                  <TextScramble text="Rp •••••••" charset="numeric" durationMs={240} />
                ) : (
                  <NumberTicker value={closingBalance} />
                )}
              </div>
              <p className="mt-1.5 text-xs text-ink-subtle">
                Selisih periode:{' '}
                <span className="font-medium text-ink tabular-nums">
                  {hideBalances ? 'Rp •••••' : formatIDR(netBalance)}
                </span>
              </p>
            </div>
            <Badge variant="neutral">IDR</Badge>
          </div>

          {/* Ringkasan Pemasukan & Pengeluaran */}
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-line bg-surface-subtle p-3.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                  <ArrowDownLeft className="h-3.5 w-3.5 text-income" />
                  Pemasukan
                </span>
                <Badge variant="income">Masuk</Badge>
              </div>
              <p className="mt-2 font-display text-xl font-semibold text-income">
                {hideBalances ? (
                  <TextScramble text="Rp ••••••" charset="numeric" />
                ) : (
                  <NumberTicker value={totalIncome} />
                )}
              </p>
            </div>

            <div className="rounded-xl border border-line bg-surface-subtle p-3.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                  <ArrowUpRight className="h-3.5 w-3.5 text-expense" />
                  Pengeluaran
                </span>
                <Badge variant="expense">Keluar</Badge>
              </div>
              <p className="mt-2 font-display text-xl font-semibold text-expense">
                {hideBalances ? (
                  <TextScramble text="Rp ••••••" charset="numeric" />
                ) : (
                  <NumberTicker value={totalExpense} />
                )}
              </p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <motion.div layoutId="quick-action-income">
              <Button
                variant="outline"
                className="w-full justify-center border-line"
                onClick={() => setActiveModal('income')}
              >
                <Plus className="h-4 w-4 text-income" />
                <span>Pemasukan</span>
              </Button>
            </motion.div>
            <motion.div layoutId="quick-action-expense">
              <Button
                variant="primary"
                className="w-full justify-center"
                onClick={() => setActiveModal('expense')}
              >
                <Plus className="h-4 w-4" />
                <span>Pengeluaran</span>
              </Button>
            </motion.div>
          </div>
        </StackingCardItem>

        {/* Card 2: Grafik Arus Keuangan */}
        <StackingCardItem index={1} className="p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-ink">Arus Keuangan</h2>
              <p className="mt-0.5 text-xs text-ink-muted">
                Perbandingan pemasukan dan pengeluaran periode terpilih
              </p>
            </div>
            <TrendingUp className="h-4 w-4 text-ink-subtle" />
          </div>

          <div className="mt-4 flex h-40 flex-col items-center justify-center rounded-xl border border-dashed border-line bg-surface-subtle/60 px-4 text-center">
            <p className="text-sm font-medium text-ink">Belum ada data arus keuangan</p>
            <p className="mt-1 max-w-xs text-xs text-ink-muted">
              Grafik otomatis aktif setelah transaksi pertama dicatat pada Phase 2 &amp; 3.
            </p>
          </div>
        </StackingCardItem>

        {/* Card 3: Transaksi Terbaru */}
        <StackingCardItem index={2} className="p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-ink">Transaksi Terbaru</h2>
              <p className="mt-0.5 text-xs text-ink-muted">
                Catatan pemasukan dan pengeluaran terakhir Anda
              </p>
            </div>
            <Badge variant="neutral">0 catatan</Badge>
          </div>

          <div className="mt-4 rounded-xl border border-dashed border-line bg-surface-subtle/60 px-4 py-8 text-center">
            <p className="text-sm font-medium text-ink">Belum ada transaksi</p>
            <p className="mt-1 text-xs text-ink-muted">
              Mulai catat transaksi harian Anda. Seluruh data tersimpan lokal di perangkat ini.
            </p>
          </div>
        </StackingCardItem>
      </StackingCards>

      {/* Shared Element Modal Preview untuk Form Input Phase 2 */}
      <SharedDetailModal
        isOpen={activeModal !== null}
        layoutId={activeModal === 'income' ? 'quick-action-income' : 'quick-action-expense'}
        title={activeModal === 'income' ? 'Tambah Pemasukan' : 'Tambah Pengeluaran'}
        subtitle="Penyimpanan IndexedDB (Dexie.js) & validasi form akan diaktifkan di Phase 2."
        onClose={() => setActiveModal(null)}
      >
        <div className="space-y-4">
          <div className="rounded-xl border border-line bg-surface-subtle p-4 text-xs leading-relaxed text-ink-muted">
            Fondasi UI, sistem tema adaptif, dan transisi Shared Element sudah siap. Pada{' '}
            <strong className="font-medium text-ink">Phase 2 — Core Finance</strong>, dialog ini
            akan terhubung langsung ke form nominal Rupiah integer, tanggal lokal, dan repository
            IndexedDB.
          </div>
          <div className="flex justify-end">
            <Button variant="primary" size="sm" onClick={() => setActiveModal(null)}>
              Mengerti
            </Button>
          </div>
        </div>
      </SharedDetailModal>
    </div>
  );
}
