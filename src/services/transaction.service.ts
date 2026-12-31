import { transactionRepository, type TransactionQueryFilter } from '@/database';
import type { Transaction, TransactionType } from '@/types';
import { transactionFormSchema } from '@/utils/validation';

export interface CreateTransactionInput {
  type: TransactionType;
  amount: number;
  date: string;
  note?: string;
}

export interface UpdateTransactionInput {
  type: TransactionType;
  amount: number;
  date: string;
  note?: string;
}

function generateTransactionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `txn_${crypto.randomUUID()}`;
  }
  return `txn_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

function normalizeNote(note?: string): string | undefined {
  if (!note) return undefined;
  const trimmed = note.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export const transactionService = {
  async listAll(): Promise<Transaction[]> {
    return transactionRepository.findAll();
  },

  async listFiltered(filter: TransactionQueryFilter): Promise<Transaction[]> {
    return transactionRepository.findFiltered(filter);
  },

  async getById(id: string): Promise<Transaction | undefined> {
    return transactionRepository.findById(id);
  },

  async create(input: CreateTransactionInput): Promise<Transaction> {
    const parsed = transactionFormSchema.parse(input);
    const now = new Date().toISOString();

    const record: Transaction = {
      id: generateTransactionId(),
      date: parsed.date,
      type: parsed.type,
      amount: parsed.amount,
      note: normalizeNote(parsed.note),
      createdAt: now,
      updatedAt: now,
    };

    return transactionRepository.create(record);
  },

  async update(id: string, input: UpdateTransactionInput): Promise<Transaction> {
    const existing = await transactionRepository.findById(id);
    if (!existing) {
      throw new Error('Transaksi tidak ditemukan.');
    }

    const parsed = transactionFormSchema.parse(input);
    const updated = await transactionRepository.update(id, {
      date: parsed.date,
      type: parsed.type,
      amount: parsed.amount,
      note: normalizeNote(parsed.note),
      updatedAt: new Date().toISOString(),
    });

    if (!updated) {
      throw new Error('Gagal memperbarui transaksi.');
    }

    return updated;
  },

  async remove(id: string): Promise<void> {
    await transactionRepository.delete(id);
  },
};
