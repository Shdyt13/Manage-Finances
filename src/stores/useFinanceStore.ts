import { create } from 'zustand';
import {
  storageService,
  transactionService,
  type CreateTransactionInput,
  type StorageEstimateInfo,
  type UpdateTransactionInput,
} from '@/services';
import type { Transaction } from '@/types';

interface FinanceState {
  transactions: Transaction[];
  openingBalance: number;
  openingBalanceConfigured: boolean;
  isLoaded: boolean;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
  storageInfo: StorageEstimateInfo | null;

  bootstrap: () => Promise<void>;
  refreshTransactions: () => Promise<void>;
  addTransaction: (input: CreateTransactionInput) => Promise<Transaction>;
  updateTransaction: (id: string, input: UpdateTransactionInput) => Promise<Transaction>;
  deleteTransaction: (id: string) => Promise<void>;
  saveOpeningBalance: (amount: number) => Promise<void>;
  clearError: () => void;
}

export const useFinanceStore = create<FinanceState>((set) => ({
  transactions: [],
  openingBalance: 0,
  openingBalanceConfigured: false,
  isLoaded: false,
  isLoading: false,
  isSaving: false,
  error: null,
  storageInfo: null,

  bootstrap: async () => {
    set({ isLoading: true, error: null });
    try {
      const [settings, transactions, storageInfo] = await Promise.all([
        storageService.initialize(),
        transactionService.listAll(),
        storageService.getStorageEstimate(),
      ]);

      set({
        transactions,
        openingBalance: settings.openingBalance,
        openingBalanceConfigured: settings.openingBalanceConfigured,
        storageInfo,
        isLoaded: true,
        isLoading: false,
      });
    } catch (err) {
      set({
        isLoading: false,
        error:
          err instanceof Error
            ? err.message
            : 'Gagal memuat penyimpanan lokal IndexedDB pada browser ini.',
      });
    }
  },

  refreshTransactions: async () => {
    try {
      const transactions = await transactionService.listAll();
      set({ transactions });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Gagal memuat ulang transaksi.',
      });
    }
  },

  addTransaction: async (input) => {
    set({ isSaving: true, error: null });
    try {
      const created = await transactionService.create(input);
      const transactions = await transactionService.listAll();
      set({ transactions, isSaving: false });
      return created;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal menyimpan transaksi.';
      set({ isSaving: false, error: message });
      throw err;
    }
  },

  updateTransaction: async (id, input) => {
    set({ isSaving: true, error: null });
    try {
      const updated = await transactionService.update(id, input);
      const transactions = await transactionService.listAll();
      set({ transactions, isSaving: false });
      return updated;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal memperbarui transaksi.';
      set({ isSaving: false, error: message });
      throw err;
    }
  },

  deleteTransaction: async (id) => {
    set({ isSaving: true, error: null });
    try {
      await transactionService.remove(id);
      const transactions = await transactionService.listAll();
      set({ transactions, isSaving: false });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal menghapus transaksi.';
      set({ isSaving: false, error: message });
      throw err;
    }
  },

  saveOpeningBalance: async (amount) => {
    set({ isSaving: true, error: null });
    try {
      const saved = await storageService.setOpeningBalance(amount);
      set({
        openingBalance: saved,
        openingBalanceConfigured: true,
        isSaving: false,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal menyimpan saldo awal.';
      set({ isSaving: false, error: message });
      throw err;
    }
  },

  clearError: () => set({ error: null }),
}));
