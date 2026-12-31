import type { Transaction, ThemeMode } from '@/types';

export interface SettingRecord {
  key: string;
  value: unknown;
  updatedAt: string;
}

export interface SecurityRecord {
  key: string;
  value: unknown;
  updatedAt: string;
}

export interface BackupHistoryRecord {
  id: string;
  kind: 'auto_snapshot' | 'manual_export' | 'pre_replace_snapshot';
  createdAt: string;
  transactionCount: number;
  payload?: string;
  encrypted?: boolean;
}

export interface MetadataRecord {
  key: string;
  value: string | number;
  updatedAt: string;
}

export interface PersistedSettings {
  theme: ThemeMode;
  currency: 'IDR';
  openingBalance: number;
  openingBalanceConfigured: boolean;
  hideBalances: boolean;
}

export type TransactionRecord = Transaction;

export const DB_STORES_V1 = {
  transactions: 'id, date, type, createdAt',
  settings: 'key',
  security: 'key',
  backup_history: 'id, createdAt, kind',
  metadata: 'key',
} as const;
