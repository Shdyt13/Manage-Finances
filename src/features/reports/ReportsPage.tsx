import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, ChevronRight } from 'lucide-react';
import { CashFlowChart } from '@/components/charts/CashFlowChart';
import { DeleteTransactionDialog, TransactionFormModal } from '@/components/forms';
import {
  SharedDetailModal,
  SharedTabs,
  TextScramble,
} from '@/components/motion';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { TransactionRow } from '@/features/transactions/TransactionRow';
import { reportService, type ReportRow } from '@/services';
import { useFinanceStore } from '@/stores/useFinanceStore';
import { usePreferencesStore } from '@/stores/usePreferencesStore';
import type { ReportPeriodType, Transaction } from '@/types';
import { getLocalDateString, getMonthRange } from '@/utils/date';
import { formatIDR, formatSignedIDR } from '@/utils/format';

const PERIOD_OPTIONS: { value: ReportPeriodType; label: string }[] = [
  { value: 'daily', label: 'Harian' },
  { value: 'weekly', label: 'Mingguan' },
  { value: 'monthly', label: 'Bulanan' },
  { value: 'yearly', label: 'Tahunan' },
  { value: 'five-yearly', label: '5 Tahunan' },
  { value: 'custom', label: 'Khusus' },
];

const PERIOD_TITLES: Record<ReportPeriodType, string> = {
  daily: 'Laporan Harian (YYYY-MM-DD)',
  weekly: 'Laporan Mingguan (ISO Week · Sen–Min)',
  monthly: 'Laporan Bulanan (Kalender)',
  yearly: 'Laporan Tahunan',
  'five-yearly': 'Laporan Lima Tahunan (Blok 5 Tahun)',
  custom: 'Laporan Rentang Khusus',
};

export function ReportsPage() {
  const transactions = useFinanceStore((s) => s.transactions);
  const hideBalances = usePreferencesStore((s) => s.hideBalances);

  const todayStr = useMemo(() => getLocalDateString(), []);
  const defaultMonth = useMemo(() => getMonthRange(), []);

  const [period, setPeriod] = useState<ReportPeriodType>('monthly');
  const [customStart, setCustomStart] = useState(defaultMonth.start);
  const [customEnd, setCustomEnd] = useState(todayStr);
  const [selectedRowKey, setSelectedRowKey] = useState<string | null>(null);
  const [editingTxn, setEditingTxn] = useState<Transaction | null>(null);
  const [deletingTxn, setDeletingTxn] = useState<Transaction | null>(null);

  const isCustomInvalid = period === 'custom' && customStart > customEnd;

  const report = useMemo(
    () =>
      reportService.generateReport(transactions, period, {
        startDate: customStart,
        endDate: customEnd,
      }),
    [transactions, period, customStart, customEnd],
  );

  // Urutan kronologis (kiri ke kanan) untuk grafik
  const chartData = useMemo(
    () =>
      [...report.rows]
        .slice(0, 12)
        .reverse()
        .map((row) => ({
          label: row.shortLabel,
          income: row.totalIncome,
          expense: row.totalExpense,
          net: row.netBalance,
        })),
    [report.rows],
  );

  const selectedRow: ReportRow | null = useMemo(() => {
    if (!selectedRowKey) return null;
    return report.rows.find((r) => r.key === selectedRowKey) ?? null;
  }, [report.rows, selectedRowKey]);

  return (
    <div className="space-y-5">
      {/* 6 Period Tabs: grid 3x2 di mobile agar tidak scroll samping, inline di desktop */}
      <div>
        <SharedTabs
          layoutId="reports-period-tabs"
          options={PERIOD_OPTIONS}
          value={period}
          onChange={(next) => {
            setPeriod(next);
            setSelectedRowKey(null);
          }}
          size="sm"
          className="grid w-full grid-cols-3 sm:inline-flex sm:w-auto"
        />
      </div>

      {/* Custom Date Picker */}
      {period === 'custom' && (
        <div className="glass-card flex flex-wrap items-center gap-2.5 rounded-2xl p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
            <Calendar className="h-3.5 w-3.5" />
            <span>Pilih Rentang:</span>
          </div>
          <input
            type="date"
            value={customStart}
            max={todayStr}
            onChange={(e) => setCustomStart(e.target.value)}
            aria-label="Tanggal mulai laporan"
            className="h-9 rounded-lg border border-line bg-surface-subtle px-2.5 text-xs text-ink tabular-nums focus:border-line-strong focus:outline-none"
          />
          <span className="text-xs text-ink-subtle">s.d.</span>
          <input
            type="date"
            value={customEnd}
            max={todayStr}
            onChange={(e) => setCustomEnd(e.target.value)}
            aria-label="Tanggal akhir laporan"
            className="h-9 rounded-lg border border-line bg-surface-subtle px-2.5 text-xs text-ink tabular-nums focus:border-line-strong focus:outline-none"
          />
          {isCustomInvalid && (
            <p className="w-full text-xs text-expense" role="alert">
              Tanggal mulai tidak boleh melebihi tanggal akhir.
            </p>
          )}
        </div>
      )}

      {/* Summary & Chart Card */}
      <Card>
        <CardHeader>
          <div>
            <p className="text-xs text-ink-subtle">Rentang Aktif</p>
            <CardTitle className="mt-1 text-base">
              <TextScramble text={PERIOD_TITLES[period]} charset="alphanumeric" durationMs={240} />
            </CardTitle>
          </div>
          <Badge variant="neutral">{report.totals.transactionCount} transaksi</Badge>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-line bg-surface-subtle p-3.5">
              <p className="text-xs text-ink-muted">Total Pemasukan</p>
              <p className="mt-1.5 font-display text-lg font-semibold text-income">
                {hideBalances ? (
                  <TextScramble text="Rp ••••••" charset="numeric" />
                ) : (
                  <span className="tabular-nums">{formatIDR(report.totals.totalIncome)}</span>
                )}
              </p>
            </div>
            <div className="rounded-xl border border-line bg-surface-subtle p-3.5">
              <p className="text-xs text-ink-muted">Total Pengeluaran</p>
              <p className="mt-1.5 font-display text-lg font-semibold text-expense">
                {hideBalances ? (
                  <TextScramble text="Rp ••••••" charset="numeric" />
                ) : (
                  <span className="tabular-nums">{formatIDR(report.totals.totalExpense)}</span>
                )}
              </p>
            </div>
            <div className="rounded-xl border border-line bg-surface-subtle p-3.5">
              <p className="text-xs text-ink-muted">Selisih Bersih</p>
              <p
                className={`mt-1.5 font-display text-lg font-semibold ${
                  report.totals.netBalance > 0
                    ? 'text-income'
                    : report.totals.netBalance < 0
                      ? 'text-expense'
                      : 'text-ink'
                }`}
              >
                {hideBalances ? (
                  <TextScramble text="Rp ••••••" charset="numeric" />
                ) : (
                  <span className="tabular-nums">{formatIDR(report.totals.netBalance)}</span>
                )}
              </p>
            </div>
          </div>

          <CashFlowChart data={chartData} hideBalances={hideBalances} height={210} />
        </CardContent>
      </Card>

      {/* Tabel Laporan Utama (PRD 5.5) */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Rincian per Periode</CardTitle>
            <p className="mt-0.5 text-xs text-ink-muted">
              Pilih baris periode untuk meninjau daftar transaksi di dalamnya.
            </p>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {report.rows.length === 0 ? (
            <div className="px-5 py-10 text-center text-xs text-ink-muted">
              Tidak ada data periode untuk rentang ini.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-135 border-collapse text-left text-sm">
                <thead>
                  <tr className="border-y border-line bg-surface-subtle/60 text-xs font-medium text-ink-muted">
                    <th className="py-2.5 pr-3 pl-5">Periode</th>
                    <th className="px-3 py-2.5 text-right">Pengeluaran</th>
                    <th className="px-3 py-2.5 text-right">Pemasukan</th>
                    <th className="px-3 py-2.5 text-right">Selisih Bersih</th>
                    <th className="py-2.5 pr-5 pl-3 text-right">Transaksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {report.rows.map((row) => (
                    <motion.tr
                      key={row.key}
                      layoutId={`report-row-${row.key}`}
                      onClick={() => setSelectedRowKey(row.key)}
                      className="cursor-pointer transition-colors hover:bg-surface-subtle/70"
                    >
                      <td className="py-3 pr-3 pl-5">
                        <p className="font-medium text-ink">{row.label}</p>
                        <p className="text-[11px] text-ink-subtle">{row.sublabel}</p>
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-xs font-medium text-expense tabular-nums">
                        {hideBalances ? 'Rp •••••' : formatIDR(row.totalExpense)}
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-xs font-medium text-income tabular-nums">
                        {hideBalances ? 'Rp •••••' : formatIDR(row.totalIncome)}
                      </td>
                      <td
                        className={`px-3 py-3 text-right font-mono text-xs font-semibold tabular-nums ${
                          row.netBalance > 0
                            ? 'text-income'
                            : row.netBalance < 0
                              ? 'text-expense'
                              : 'text-ink-muted'
                        }`}
                      >
                        {hideBalances ? 'Rp •••••' : formatSignedIDR(row.netBalance)}
                      </td>
                      <td className="py-3 pr-5 pl-3 text-right">
                        <span className="inline-flex items-center gap-1 text-xs text-ink-muted tabular-nums">
                          {row.transactionCount}
                          <ChevronRight className="h-3.5 w-3.5 text-ink-subtle" />
                        </span>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Shared Element Drill-Down Modal */}
      <SharedDetailModal
        isOpen={selectedRow !== null}
        layoutId={selectedRow ? `report-row-${selectedRow.key}` : undefined}
        title={selectedRow ? selectedRow.label : 'Detail Periode'}
        subtitle={
          selectedRow
            ? `${selectedRow.sublabel} · ${selectedRow.transactionCount} transaksi`
            : undefined
        }
        onClose={() => setSelectedRowKey(null)}
      >
        {selectedRow && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="rounded-xl border border-line bg-surface-subtle p-2.5">
                <p className="text-ink-muted">Pemasukan</p>
                <p className="mt-0.5 font-mono font-semibold text-income tabular-nums">
                  {hideBalances ? 'Rp ••••' : formatIDR(selectedRow.totalIncome)}
                </p>
              </div>
              <div className="rounded-xl border border-line bg-surface-subtle p-2.5">
                <p className="text-ink-muted">Pengeluaran</p>
                <p className="mt-0.5 font-mono font-semibold text-expense tabular-nums">
                  {hideBalances ? 'Rp ••••' : formatIDR(selectedRow.totalExpense)}
                </p>
              </div>
              <div className="rounded-xl border border-line bg-surface-subtle p-2.5">
                <p className="text-ink-muted">Selisih</p>
                <p className="mt-0.5 font-mono font-semibold text-ink tabular-nums">
                  {hideBalances ? 'Rp ••••' : formatSignedIDR(selectedRow.netBalance)}
                </p>
              </div>
            </div>

            {selectedRow.transactions.length === 0 ? (
              <div className="rounded-xl border border-dashed border-line bg-surface-subtle/60 py-8 text-center text-xs text-ink-muted">
                Tidak ada transaksi tercatat pada periode ini.
              </div>
            ) : (
              <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
                {selectedRow.transactions.map((txn) => (
                  <TransactionRow
                    key={txn.id}
                    transaction={txn}
                    hideBalance={hideBalances}
                    onEdit={(t) => setEditingTxn(t)}
                    onDelete={(t) => setDeletingTxn(t)}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </SharedDetailModal>

      {/* Edit & Delete Modals from Drill-Down */}
      <TransactionFormModal
        isOpen={editingTxn !== null}
        mode="edit"
        transaction={editingTxn}
        onClose={() => setEditingTxn(null)}
      />

      <DeleteTransactionDialog
        transaction={deletingTxn}
        onClose={() => setDeletingTxn(null)}
      />
    </div>
  );
}
