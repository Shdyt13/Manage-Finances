import type { ReportPeriodType, Transaction } from '@/types';
import { formatDisplayDate, getIsoWeekRange, getLocalDateString } from '@/utils/date';
import { financialService } from './financial.service';

export interface ReportRow {
  key: string;
  label: string;
  shortLabel: string;
  sublabel: string;
  startDate: string;
  endDate: string;
  totalIncome: number;
  totalExpense: number;
  netBalance: number;
  transactionCount: number;
  transactions: Transaction[];
}

export interface ReportResult {
  period: ReportPeriodType;
  rows: ReportRow[];
  totals: {
    totalIncome: number;
    totalExpense: number;
    netBalance: number;
    transactionCount: number;
  };
}

export interface CashFlowPoint {
  label: string;
  income: number;
  expense: number;
  net: number;
}

function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

const MONTH_SHORT_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

const MONTH_LONG_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

function buildRowFromTransactions(
  meta: Pick<ReportRow, 'key' | 'label' | 'shortLabel' | 'sublabel' | 'startDate' | 'endDate'>,
  txns: Transaction[],
): ReportRow {
  const summary = financialService.calculateSummary(txns, 0);
  const sorted = [...txns].sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return b.createdAt.localeCompare(a.createdAt);
  });

  return {
    ...meta,
    totalIncome: summary.totalIncome,
    totalExpense: summary.totalExpense,
    netBalance: summary.netBalance,
    transactionCount: sorted.length,
    transactions: sorted,
  };
}

function computeFiveYearStart(year: number): number {
  // Selaras dengan contoh PRD (2027-2031, 2022-2026, dst.)
  return Math.floor((year - 2022) / 5) * 5 + 2022;
}

export const reportService = {
  generateReport(
    transactions: Transaction[],
    period: ReportPeriodType,
    options?: { startDate?: string; endDate?: string; referenceDate?: Date },
  ): ReportResult {
    const now = options?.referenceDate ?? new Date();
    const todayStr = getLocalDateString(now);

    // Periode di masa depan tidak ditampilkan seolah memiliki data aktual (PRD 5.5)
    const eligible = transactions.filter((t) => t.date <= todayStr);

    let rows: ReportRow[] = [];

    if (period === 'daily') {
      const grouped = new Map<string, Transaction[]>();
      // Sertakan 7 hari terakhir (sampai hari ini) agar periode kosong tetap terlihat rapi
      for (let i = 0; i < 7; i += 1) {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
        grouped.set(getLocalDateString(d), []);
      }
      for (const txn of eligible) {
        const list = grouped.get(txn.date) ?? [];
        list.push(txn);
        grouped.set(txn.date, list);
      }

      rows = Array.from(grouped.entries())
        .sort(([a], [b]) => b.localeCompare(a))
        .map(([dateKey, txns]) => {
          const d = parseLocalDate(dateKey);
          return buildRowFromTransactions(
            {
              key: dateKey,
              label: formatDisplayDate(dateKey),
              shortLabel: `${d.getDate()} ${MONTH_SHORT_ID[d.getMonth()]}`,
              sublabel: dateKey,
              startDate: dateKey,
              endDate: dateKey,
            },
            txns,
          );
        });
    } else if (period === 'weekly') {
      const grouped = new Map<
        string,
        { start: string; end: string; weekNumber: number; isoYear: number; txns: Transaction[] }
      >();

      // 6 minggu ISO terakhir sampai minggu berjalan
      for (let i = 0; i < 6; i += 1) {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i * 7);
        const w = getIsoWeekRange(d);
        const key = `${w.isoYear}-W${String(w.weekNumber).padStart(2, '0')}`;
        if (!grouped.has(key)) {
          grouped.set(key, { ...w, txns: [] });
        }
      }

      for (const txn of eligible) {
        const w = getIsoWeekRange(parseLocalDate(txn.date));
        const key = `${w.isoYear}-W${String(w.weekNumber).padStart(2, '0')}`;
        const existing = grouped.get(key) ?? { ...w, txns: [] };
        existing.txns.push(txn);
        grouped.set(key, existing);
      }

      rows = Array.from(grouped.entries())
        .sort(([a], [b]) => b.localeCompare(a))
        .map(([key, bucket]) =>
          buildRowFromTransactions(
            {
              key,
              label: `Minggu ${bucket.weekNumber}, ${bucket.isoYear}`,
              shortLabel: `W${bucket.weekNumber}`,
              sublabel: `${formatDisplayDate(bucket.start)} – ${formatDisplayDate(bucket.end)}`,
              startDate: bucket.start,
              endDate: bucket.end,
            },
            bucket.txns,
          ),
        );
    } else if (period === 'monthly') {
      const grouped = new Map<string, Transaction[]>();

      // 6 bulan kalender terakhir sampai bulan ini
      for (let i = 0; i < 6; i += 1) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        grouped.set(key, []);
      }

      for (const txn of eligible) {
        const key = txn.date.slice(0, 7);
        const list = grouped.get(key) ?? [];
        list.push(txn);
        grouped.set(key, list);
      }

      rows = Array.from(grouped.entries())
        .sort(([a], [b]) => b.localeCompare(a))
        .map(([key, txns]) => {
          const [y, m] = key.split('-').map(Number);
          const startDate = `${key}-01`;
          const lastDay = new Date(y, m, 0).getDate();
          const endDate = `${key}-${String(lastDay).padStart(2, '0')}`;
          return buildRowFromTransactions(
            {
              key,
              label: `${MONTH_LONG_ID[(m || 1) - 1]} ${y}`,
              shortLabel: `${MONTH_SHORT_ID[(m || 1) - 1]} ${String(y).slice(-2)}`,
              sublabel: key,
              startDate,
              endDate,
            },
            txns,
          );
        });
    } else if (period === 'yearly') {
      const grouped = new Map<string, Transaction[]>();
      const currentYear = now.getFullYear();

      // 3 tahun terakhir sampai tahun berjalan
      for (let i = 0; i < 3; i += 1) {
        grouped.set(String(currentYear - i), []);
      }

      for (const txn of eligible) {
        const key = txn.date.slice(0, 4);
        const list = grouped.get(key) ?? [];
        list.push(txn);
        grouped.set(key, list);
      }

      rows = Array.from(grouped.entries())
        .sort(([a], [b]) => b.localeCompare(a))
        .map(([yearStr, txns]) =>
          buildRowFromTransactions(
            {
              key: yearStr,
              label: `Tahun ${yearStr}`,
              shortLabel: yearStr,
              sublabel: `1 Jan – 31 Des ${yearStr}`,
              startDate: `${yearStr}-01-01`,
              endDate: `${yearStr}-12-31`,
            },
            txns,
          ),
        );
    } else if (period === 'five-yearly') {
      const grouped = new Map<number, Transaction[]>();
      const currentBlockStart = computeFiveYearStart(now.getFullYear());
      grouped.set(currentBlockStart, []);

      for (const txn of eligible) {
        const year = Number(txn.date.slice(0, 4));
        const blockStart = computeFiveYearStart(year);
        const list = grouped.get(blockStart) ?? [];
        list.push(txn);
        grouped.set(blockStart, list);
      }

      rows = Array.from(grouped.entries())
        .sort(([a], [b]) => b - a)
        .map(([startYear, txns]) => {
          const endYear = startYear + 4;
          const key = `${startYear}-${endYear}`;
          return buildRowFromTransactions(
            {
              key,
              label: `${startYear}–${endYear}`,
              shortLabel: `${startYear}–${String(endYear).slice(-2)}`,
              sublabel: `Blok 5 tahun (${startYear} s.d. ${endYear})`,
              startDate: `${startYear}-01-01`,
              endDate: `${endYear}-12-31`,
            },
            txns,
          );
        });
    } else {
      // Custom range
      const startDate = options?.startDate || `${todayStr.slice(0, 7)}-01`;
      const rawEnd = options?.endDate || todayStr;
      const endDate = rawEnd > todayStr ? todayStr : rawEnd;

      if (startDate <= endDate) {
        const inRange = eligible.filter((t) => t.date >= startDate && t.date <= endDate);
        const byDate = new Map<string, Transaction[]>();
        for (const txn of inRange) {
          const list = byDate.get(txn.date) ?? [];
          list.push(txn);
          byDate.set(txn.date, list);
        }

        if (byDate.size === 0) {
          rows = [
            buildRowFromTransactions(
              {
                key: `${startDate}_${endDate}`,
                label: `${formatDisplayDate(startDate)} – ${formatDisplayDate(endDate)}`,
                shortLabel: 'Rentang',
                sublabel: `${startDate} s.d. ${endDate}`,
                startDate,
                endDate,
              },
              [],
            ),
          ];
        } else {
          rows = Array.from(byDate.entries())
            .sort(([a], [b]) => b.localeCompare(a))
            .map(([dateKey, txns]) => {
              const d = parseLocalDate(dateKey);
              return buildRowFromTransactions(
                {
                  key: dateKey,
                  label: formatDisplayDate(dateKey),
                  shortLabel: `${d.getDate()} ${MONTH_SHORT_ID[d.getMonth()]}`,
                  sublabel: dateKey,
                  startDate: dateKey,
                  endDate: dateKey,
                },
                txns,
              );
            });
        }
      }
    }

    const totalIncome = rows.reduce((acc, r) => acc + r.totalIncome, 0);
    const totalExpense = rows.reduce((acc, r) => acc + r.totalExpense, 0);
    const transactionCount = rows.reduce((acc, r) => acc + r.transactionCount, 0);

    return {
      period,
      rows,
      totals: {
        totalIncome,
        totalExpense,
        netBalance: totalIncome - totalExpense,
        transactionCount,
      },
    };
  },

  buildDashboardSeries(
    transactions: Transaction[],
    range: 'today' | 'week' | 'month',
    referenceDate: Date = new Date(),
  ): CashFlowPoint[] {
    const todayStr = getLocalDateString(referenceDate);

    if (range === 'today') {
      const todayTxns = transactions.filter((t) => t.date === todayStr);
      const summary = financialService.calculateSummary(todayTxns, 0);
      return [
        {
          label: 'Hari Ini',
          income: summary.totalIncome,
          expense: summary.totalExpense,
          net: summary.netBalance,
        },
      ];
    }

    if (range === 'week') {
      const week = getIsoWeekRange(referenceDate);
      const start = parseLocalDate(week.start);
      const dayLabels = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
      const points: CashFlowPoint[] = [];

      for (let i = 0; i < 7; i += 1) {
        const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
        const key = getLocalDateString(d);
        if (key > todayStr) break;
        const dayTxns = transactions.filter((t) => t.date === key);
        const summary = financialService.calculateSummary(dayTxns, 0);
        points.push({
          label: dayLabels[i],
          income: summary.totalIncome,
          expense: summary.totalExpense,
          net: summary.netBalance,
        });
      }
      return points;
    }

    // Bulan ini: kelompokkan per minggu kalender di bulan berjalan (M1..M5) sampai hari ini
    const year = referenceDate.getFullYear();
    const month = referenceDate.getMonth();
    const currentDay = referenceDate.getDate();
    const buckets: { label: string; startDay: number; endDay: number }[] = [
      { label: '1–7', startDay: 1, endDay: 7 },
      { label: '8–14', startDay: 8, endDay: 14 },
      { label: '15–21', startDay: 15, endDay: 21 },
      { label: '22–28', startDay: 22, endDay: 28 },
      { label: '29–31', startDay: 29, endDay: 31 },
    ];

    const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}`;
    const monthTxns = transactions.filter(
      (t) => t.date.startsWith(monthPrefix) && t.date <= todayStr,
    );

    return buckets
      .filter((b) => b.startDay <= currentDay)
      .map((bucket) => {
        const bucketTxns = monthTxns.filter((t) => {
          const day = Number(t.date.slice(8, 10));
          return day >= bucket.startDay && day <= bucket.endDay;
        });
        const summary = financialService.calculateSummary(bucketTxns, 0);
        return {
          label: bucket.label,
          income: summary.totalIncome,
          expense: summary.totalExpense,
          net: summary.netBalance,
        };
      });
  },
};
