import { db } from '../db';
import type { Transaction, TransactionType } from '@/types';

export interface TransactionQueryFilter {
  type?: TransactionType;
  startDate?: string; // YYYY-MM-DD inclusive
  endDate?: string; // YYYY-MM-DD inclusive
  search?: string;
}

export const transactionRepository = {
  async findAll(): Promise<Transaction[]> {
    const items = await db.transactions.orderBy('date').reverse().toArray();
    return items.sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return b.createdAt.localeCompare(a.createdAt);
    });
  },

  async findById(id: string): Promise<Transaction | undefined> {
    return db.transactions.get(id);
  },

  async findFiltered(filter: TransactionQueryFilter = {}): Promise<Transaction[]> {
    let collection =
      filter.startDate && filter.endDate
        ? db.transactions.where('date').between(filter.startDate, filter.endDate, true, true)
        : filter.type
          ? db.transactions.where('type').equals(filter.type)
          : db.transactions.toCollection();

    let items = await collection.toArray();

    if (filter.type) {
      items = items.filter((item) => item.type === filter.type);
    }
    if (filter.startDate) {
      items = items.filter((item) => item.date >= filter.startDate!);
    }
    if (filter.endDate) {
      items = items.filter((item) => item.date <= filter.endDate!);
    }
    if (filter.search && filter.search.trim().length > 0) {
      const q = filter.search.trim().toLowerCase();
      items = items.filter((item) => (item.note ?? '').toLowerCase().includes(q));
    }

    return items.sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return b.createdAt.localeCompare(a.createdAt);
    });
  },

  async create(transaction: Transaction): Promise<Transaction> {
    await db.transactions.add(transaction);
    return transaction;
  },

  async update(id: string, changes: Partial<Omit<Transaction, 'id' | 'createdAt'>>): Promise<Transaction | undefined> {
    await db.transactions.update(id, changes);
    return db.transactions.get(id);
  },

  async delete(id: string): Promise<void> {
    await db.transactions.delete(id);
  },

  async count(): Promise<number> {
    return db.transactions.count();
  },
};
