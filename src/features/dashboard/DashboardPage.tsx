import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Plus,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { CashFlowChart } from '@/components/charts/CashFlowChart';
import {
  DeleteTransactionDialog,
  OpeningBalanceModal,
  TransactionFormModal,
} from '@/components/forms';
import {
  SharedTabs,
  StackingCardItem,
  StackingCards,
  TextScramble,
} from '@/components/motion';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { TransactionRow } from '@/features/transactions/TransactionRow';
import { financialService, reportService } from '@/services';
import { useFinanceStore } from '@/stores/useFinanceStore';
import { usePreferencesStore } from '@/stores/usePreferencesStore';
import type { Transaction, TransactionType } from '@/types';
import {
  formatFullDisplayDate,
  formatMonthYear,
  getIsoWeekRange,
  getLocalDateString,
  getMonthRange,
} from '@/utils/date';
import { formatIDR, formatSignedIDR } from '@/utils/format';

type SummaryRange = 'today' | 'week' | 'month';

const RANGE_OPTIONS: { value: SummaryRange; label: string }[] = [
  { value: 'today', label: 'Hari Ini' },
  { value: 'week', label: 'Minggu Ini' },
  { value: 'month', label: 'Bulan Ini' },
];

export function DashboardPage() {
  const hideBalances = usePreferencesStore((s) => s.hideBalances);
  const transactions = useFinanceStore((s) => s.transactions);
  const openingBalance = useFinanceStore((s) => s.openingBalance);
  const openingBalanceConfigured = useFinanceStore((s) => s.openingBalanceConfigured);

  const [range, setRange] = useState<SummaryRange>('month');
  const [createType, setCreateType] = useState<TransactionType | null>(null);
  const [editingTxn, setEditingTxn] = useState<Transaction | null>(null);
  const [deletingTxn, setDeletingTxn] = useState<Transaction | null>(null);
  const [showOpeningModal, setShowOpeningModal] = useState(false);

  const now = useMemo(() => new Date(), []);
  const todayStr = useMemo(() => getLocalDateString(now), [now]);
  const isoWeek = useMemo(() => getIsoWeekRange(now), [now]);
  const monthRange = useMemo(() => getMonthRange(now), [now]);

  const rangeLabel = useMemo(() => {
    if (range === 'today') return formatFullDisplayDate(now);
    if (range === 'week') return `Minggu ISO ${isoWeek.weekNumber} · ${isoWeek.isoYear}`;
    return formatMonthYear(now);
  }, [range, now, isoWeek]);

  const periodTransactions = useMemo(() => {
    if (range === 'today') {
      return transactions.filter((t) => t.date === todayStr);
    }
    if (range === 'week') {
      return transactions.filter((t) => t.date >= isoWeek.start && t.date <= isoWeek.end);
    }
    return transactions.filter((t) => t.date >= monthRange.start && t.date <= monthRange.end);
  }, [transactions, range, todayStr, isoWeek, monthRange]);

  const summary = useMemo(
    () =>
      financialService.calculateDashboardSummary(
        transactions,
        periodTransactions,
        openingBalance,
      ),
    [transactions, periodTransactions, openingBalance],
  );

  const chartSeries = useMemo(
    () => reportService.buildDashboardSeries(transactions, range, now),
    [transactions, range, now],
  );

  const recentTransactions = useMemo(() => transactions.slice(0, 5), [transactions]);

  return (
    <div className="space-y-6">
      {/* Banner Saldo Awal jika belum pernah dikonfigurasi */}
      {!openingBalanceConfigured && (
        <div className="glass-card flex flex-col gap-3 rounded-2xl border-brand-blue/25 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-ink">Atur Saldo Awal Anda</p>
            <p className="mt-0.5 text-xs text-ink-muted">
              Tentukan saldo pembuka dalam Rupiah agar saldo berjalan dihitung akurat.
            </p>
          </div>
          <Button size="sm" variant="primary" onClick={() => setShowOpeningModal(true)}>
            Atur Saldo Awal
          </Button>
        </div>
      )}

      {/* Header Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium text-ink-subtle">Periode Ringkasan</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-sm font-medium text-ink">
            <Calendar className="h-3.5 w-3.5 text-ink-muted" />
            <TextScramble text={rangeLabel} charset="alphanumeric" durationMs={220} />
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

      {/* Hero Card: Saldo Berjalan & Quick Actions (non-sticky agar tombol tidak pernah tertutup) */}
      <section className="glass-card relative overflow-hidden rounded-2xl p-5 sm:p-6">
        {/* Subtle Brand Accent Sheen (pantulan tipis) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-20 h-40 w-40 rounded-full bg-brand-blue/7 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 h-36 w-36 rounded-full bg-income/6 blur-3xl"
        />
        <div className="relative flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted">
              <Wallet className="h-3.5 w-3.5 text-brand-blue" />
              Saldo Berjalan
            </span>
            <div className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              {hideBalances ? (
                <TextScramble text="Rp •••••••" charset="numeric" durationMs={240} />
              ) : (
                <span className="tabular-nums">{formatIDR(summary.closingBalance)}</span>
              )}
            </div>
            <p className="mt-1.5 text-xs text-ink-subtle">
              Selisih periode:{' '}
              <span
                className={`font-medium tabular-nums ${
                  summary.netBalance > 0
                    ? 'text-income'
                    : summary.netBalance < 0
                      ? 'text-expense'
                      : 'text-ink'
                }`}
              >
                {hideBalances ? 'Rp •••••' : formatSignedIDR(summary.netBalance)}
              </span>
            </p>
          </div>
          <Badge variant="brand">IDR</Badge>
        </div>

        {/* Ringkasan Pemasukan & Pengeluaran */}
        <div className="relative mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="glass-subtle rounded-xl border-income/20 p-3.5">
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
                <span className="tabular-nums">{formatIDR(summary.totalIncome)}</span>
              )}
            </p>
          </div>

          <div className="glass-subtle rounded-xl border-expense/20 p-3.5">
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
                <span className="tabular-nums">{formatIDR(summary.totalExpense)}</span>
              )}
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="relative mt-4 grid grid-cols-2 gap-2.5">
          <motion.div layoutId="quick-action-income">
            <Button
              variant="income"
              className="w-full justify-center"
              onClick={() => setCreateType('income')}
            >
              <Plus className="h-4 w-4" />
              <span>Pemasukan</span>
            </Button>
          </motion.div>
          <motion.div layoutId="quick-action-expense">
            <Button
              variant="expense"
              className="w-full justify-center"
              onClick={() => setCreateType('expense')}
            >
              <Plus className="h-4 w-4" />
              <span>Pengeluaran</span>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Stacking Cards untuk Analisis & Riwayat Terbaru */}
      <StackingCards>
        {/* Card 1: Grafik Arus Keuangan (Recharts) */}
        <StackingCardItem index={0} baseTopPx={16} offsetStepPx={56} className="p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-ink">Arus Keuangan</h2>
              <p className="mt-0.5 text-xs text-ink-muted">
                Perbandingan pemasukan &amp; pengeluaran ({periodTransactions.length} transaksi)
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-ink-muted">
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-income" />
                Masuk
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-expense" />
                Keluar
              </span>
              <TrendingUp className="hidden h-4 w-4 text-ink-subtle sm:block" />
            </div>
          </div>

          <div className="mt-4">
            <CashFlowChart data={chartSeries} hideBalances={hideBalances} height={200} />
          </div>
        </StackingCardItem>

        {/* Card 2: Transaksi Terbaru */}
        <StackingCardItem index={1} baseTopPx={16} offsetStepPx={56} className="p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-ink">Transaksi Terbaru</h2>
              <p className="mt-0.5 text-xs text-ink-muted">
                5 catatan terakhir dari database lokal perangkat Anda
              </p>
            </div>
            <Link
              to="/transactions"
              className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted transition-colors hover:text-ink"
            >
              <span>Lihat semua</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentTransactions.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-line bg-surface-subtle/60 px-4 py-8 text-center">
              <p className="text-sm font-medium text-ink">Belum ada transaksi</p>
              <p className="mt-1 text-xs text-ink-muted">
                Klik tombol Pemasukan atau Pengeluaran di atas untuk mencatat transaksi pertama.
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-2">
              {recentTransactions.map((txn) => (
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
        </StackingCardItem>
      </StackingCards>

      {/* Modals */}
      <TransactionFormModal
        isOpen={createType !== null}
        mode="create"
        defaultType={createType ?? 'expense'}
        layoutId={createType === 'income' ? 'quick-action-income' : 'quick-action-expense'}
        onClose={() => setCreateType(null)}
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

      <OpeningBalanceModal
        isOpen={showOpeningModal}
        onClose={() => setShowOpeningModal(false)}
      />
    </div>
  );
}
