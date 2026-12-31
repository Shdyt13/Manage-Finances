import { describe, expect, it } from 'vitest';
import { financialService } from '@/services/financial.service';
import type { Transaction } from '@/types';

const sampleTxns: Transaction[] = [
  {
    id: 'txn_1',
    date: '2026-12-01',
    type: 'income',
    amount: 5_000_000,
    note: 'Gaji',
    createdAt: '2026-12-01T08:00:00.000Z',
    updatedAt: '2026-12-01T08:00:00.000Z',
  },
  {
    id: 'txn_2',
    date: '2026-12-05',
    type: 'expense',
    amount: 1_250_000,
    note: 'Belanja bulanan',
    createdAt: '2026-12-05T10:00:00.000Z',
    updatedAt: '2026-12-05T10:00:00.000Z',
  },
  {
    id: 'txn_3',
    date: '2026-12-10',
    type: 'expense',
    amount: 250_000,
    createdAt: '2026-12-10T12:00:00.000Z',
    updatedAt: '2026-12-10T12:00:00.000Z',
  },
];

describe('financialService', () => {
  it('calculates totalIncome, totalExpense, netBalance, and closingBalance accurately', () => {
    const result = financialService.calculateSummary(sampleTxns, 1_000_000);
    expect(result.totalIncome).toBe(5_000_000);
    expect(result.totalExpense).toBe(1_500_000);
    expect(result.netBalance).toBe(3_500_000);
    expect(result.closingBalance).toBe(4_500_000);
  });

  it('handles empty transactions with opening balance', () => {
    const result = financialService.calculateSummary([], 750_000);
    expect(result).toEqual({
      totalIncome: 0,
      totalExpense: 0,
      netBalance: 0,
      closingBalance: 750_000,
    });
  });

  it('computes dashboard closingBalance from all transactions while period totals reflect filtered range', () => {
    const periodOnly = [sampleTxns[2]]; // expense 250_000
    const result = financialService.calculateDashboardSummary(sampleTxns, periodOnly, 500_000);
    expect(result.totalIncome).toBe(0);
    expect(result.totalExpense).toBe(250_000);
    expect(result.netBalance).toBe(-250_000);
    expect(result.closingBalance).toBe(4_000_000); // 500k + (5M - 1.5M)
  });
});
