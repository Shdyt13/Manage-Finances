import { describe, expect, it } from 'vitest';
import { reportService } from '@/services/report.service';
import type { Transaction } from '@/types';

const refDate = new Date(2026, 11, 31); // 31 Desember 2026

const txns: Transaction[] = [
  {
    id: 't1',
    date: '2026-12-31',
    type: 'income',
    amount: 1_000_000,
    note: 'Bonus akhir tahun',
    createdAt: '2026-12-31T09:00:00.000Z',
    updatedAt: '2026-12-31T09:00:00.000Z',
  },
  {
    id: 't2',
    date: '2026-12-28', // Senin minggu ISO 53
    type: 'expense',
    amount: 200_000,
    note: 'Transport',
    createdAt: '2026-12-28T09:00:00.000Z',
    updatedAt: '2026-12-28T09:00:00.000Z',
  },
  {
    id: 't3',
    date: '2025-06-15',
    type: 'income',
    amount: 3_000_000,
    note: 'Proyek 2025',
    createdAt: '2025-06-15T09:00:00.000Z',
    updatedAt: '2025-06-15T09:00:00.000Z',
  },
  {
    id: 't_future',
    date: '2027-01-15', // Masa depan relatif terhadap refDate
    type: 'income',
    amount: 9_999_999,
    note: 'Masa depan',
    createdAt: '2027-01-15T09:00:00.000Z',
    updatedAt: '2027-01-15T09:00:00.000Z',
  },
];

describe('reportService (6 report periods)', () => {
  it('excludes future transactions from actual reports', () => {
    const res = reportService.generateReport(txns, 'yearly', { referenceDate: refDate });
    expect(res.totals.totalIncome).toBe(4_000_000);
    expect(res.rows.some((r) => r.key === '2027')).toBe(false);
  });

  it('aggregates daily report accurately', () => {
    const res = reportService.generateReport(txns, 'daily', { referenceDate: refDate });
    const dec31 = res.rows.find((r) => r.key === '2026-12-31');
    expect(dec31?.totalIncome).toBe(1_000_000);
    expect(dec31?.transactionCount).toBe(1);
  });

  it('aggregates ISO weekly report (Monday–Sunday)', () => {
    const res = reportService.generateReport(txns, 'weekly', { referenceDate: refDate });
    // 28 Des 2026 (Senin) dan 31 Des 2026 (Kamis) berada dalam minggu ISO yang sama
    const latestWeek = res.rows[0];
    expect(latestWeek.totalIncome).toBe(1_000_000);
    expect(latestWeek.totalExpense).toBe(200_000);
    expect(latestWeek.netBalance).toBe(800_000);
  });

  it('aggregates monthly and five-yearly blocks correctly', () => {
    const monthly = reportService.generateReport(txns, 'monthly', { referenceDate: refDate });
    const dec2026 = monthly.rows.find((r) => r.key === '2026-12');
    expect(dec2026?.netBalance).toBe(800_000);

    const fiveYearly = reportService.generateReport(txns, 'five-yearly', {
      referenceDate: refDate,
    });
    const block2022 = fiveYearly.rows.find((r) => r.key === '2022-2026');
    expect(block2022?.totalIncome).toBe(4_000_000);
    expect(block2022?.totalExpense).toBe(200_000);
  });

  it('aggregates custom date range accurately', () => {
    const res = reportService.generateReport(txns, 'custom', {
      startDate: '2026-12-01',
      endDate: '2026-12-31',
      referenceDate: refDate,
    });
    expect(res.totals.totalIncome).toBe(1_000_000);
    expect(res.totals.totalExpense).toBe(200_000);
    expect(res.totals.transactionCount).toBe(2);
  });
});
