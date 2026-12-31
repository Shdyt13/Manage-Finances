export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD, tanggal kalender lokal
  type: TransactionType;
  amount: number; // integer Rupiah
  note?: string;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

export interface FinancialSummary {
  totalIncome: number;
  totalExpense: number;
  netBalance: number;
  closingBalance: number;
}

export type ReportPeriodType =
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'yearly'
  | 'five-yearly'
  | 'custom';

export type ThemeMode = 'adaptive' | 'light' | 'dark';

export interface AppSettings {
  theme: ThemeMode;
  currency: 'IDR';
  openingBalance: number;
  hideBalances: boolean;
}
