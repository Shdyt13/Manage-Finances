import { useState } from 'react';
import { NumberTicker, SharedTabs, TextScramble } from '@/components/motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { usePreferencesStore } from '@/stores/usePreferencesStore';
import type { ReportPeriodType } from '@/types';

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
  const hideBalances = usePreferencesStore((s) => s.hideBalances);
  const [period, setPeriod] = useState<ReportPeriodType>('monthly');

  return (
    <div className="space-y-5">
      {/* 6 Period Tabs (horizontal scroll on narrow screens) */}
      <div className="-mx-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        <SharedTabs
          layoutId="reports-period-tabs"
          options={PERIOD_OPTIONS}
          value={period}
          onChange={setPeriod}
          size="sm"
        />
      </div>

      {/* Period Header & Summary */}
      <Card>
        <CardHeader>
          <div>
            <p className="text-xs text-ink-subtle">Rentang Aktif</p>
            <CardTitle className="mt-1 text-base">
              <TextScramble text={PERIOD_TITLES[period]} charset="alphanumeric" durationMs={240} />
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-line bg-surface-subtle p-3.5">
              <p className="text-xs text-ink-muted">Total Pemasukan</p>
              <p className="mt-1.5 font-display text-lg font-semibold text-income">
                {hideBalances ? (
                  <TextScramble text="Rp ••••••" charset="numeric" />
                ) : (
                  <NumberTicker value={0} />
                )}
              </p>
            </div>
            <div className="rounded-xl border border-line bg-surface-subtle p-3.5">
              <p className="text-xs text-ink-muted">Total Pengeluaran</p>
              <p className="mt-1.5 font-display text-lg font-semibold text-expense">
                {hideBalances ? (
                  <TextScramble text="Rp ••••••" charset="numeric" />
                ) : (
                  <NumberTicker value={0} />
                )}
              </p>
            </div>
            <div className="rounded-xl border border-line bg-surface-subtle p-3.5">
              <p className="text-xs text-ink-muted">Selisih Bersih</p>
              <p className="mt-1.5 font-display text-lg font-semibold text-ink">
                {hideBalances ? (
                  <TextScramble text="Rp ••••••" charset="numeric" />
                ) : (
                  <NumberTicker value={0} />
                )}
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-dashed border-line bg-surface-subtle/60 px-4 py-10 text-center">
            <p className="text-sm font-medium text-ink">Tabel agregasi laporan siap di Phase 3</p>
            <p className="mt-1 text-xs text-ink-muted">
              Kolom periode, total pengeluaran, total pemasukan, selisih bersih, dan detail
              transaksi per baris akan ditampilkan di sini.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
