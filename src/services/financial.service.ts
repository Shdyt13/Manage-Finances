import type { FinancialSummary, Transaction } from '@/types';

function safeAdd(a: number, b: number): number {
  const result = a + b;
  if (!Number.isSafeInteger(result)) {
    throw new RangeError('Perhitungan keuangan melebihi batas integer aman JavaScript.');
  }
  return result;
}

export const financialService = {
  /**
   * Menghitung ringkasan keuangan sesuai rumus PRD Section 6.2:
   * netBalance = totalIncome - totalExpense
   * closingBalance = openingBalance + netBalance
   */
  calculateSummary(transactions: Transaction[], openingBalance: number = 0): FinancialSummary {
    const safeOpening = Number.isSafeInteger(openingBalance) ? openingBalance : 0;
    let totalIncome = 0;
    let totalExpense = 0;

    for (const txn of transactions) {
      const amount = Number.isSafeInteger(txn.amount) ? txn.amount : 0;
      if (txn.type === 'income') {
        totalIncome = safeAdd(totalIncome, amount);
      } else if (txn.type === 'expense') {
        totalExpense = safeAdd(totalExpense, amount);
      }
    }

    const netBalance = totalIncome - totalExpense;
    const closingBalance = safeAdd(safeOpening, netBalance);

    return {
      totalIncome,
      totalExpense,
      netBalance,
      closingBalance,
    };
  },

  /**
   * Menghitung saldo berjalan keseluruhan dari seluruh transaksi + saldo awal,
   * sementara pemasukan, pengeluaran, dan selisih dihitung berdasarkan periode terpilih.
   */
  calculateDashboardSummary(
    allTransactions: Transaction[],
    periodTransactions: Transaction[],
    openingBalance: number = 0,
  ): FinancialSummary {
    const overall = this.calculateSummary(allTransactions, openingBalance);
    const period = this.calculateSummary(periodTransactions, 0);

    return {
      totalIncome: period.totalIncome,
      totalExpense: period.totalExpense,
      netBalance: period.netBalance,
      closingBalance: overall.closingBalance,
    };
  },
};
