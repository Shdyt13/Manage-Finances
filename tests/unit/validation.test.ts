import { describe, expect, it } from 'vitest';
import { openingBalanceSchema, transactionFormSchema } from '@/utils/validation';

describe('Zod validation schemas', () => {
  it('accepts valid transaction with empty optional note', () => {
    const parsed = transactionFormSchema.safeParse({
      type: 'expense',
      amount: 25000,
      date: '2026-12-31',
      note: '',
    });
    expect(parsed.success).toBe(true);
  });

  it('rejects zero, negative, and floating-point transaction amounts', () => {
    expect(
      transactionFormSchema.safeParse({ type: 'income', amount: 0, date: '2026-12-31' }).success,
    ).toBe(false);
    expect(
      transactionFormSchema.safeParse({ type: 'income', amount: -5000, date: '2026-12-31' })
        .success,
    ).toBe(false);
    expect(
      transactionFormSchema.safeParse({ type: 'income', amount: 1500.5, date: '2026-12-31' })
        .success,
    ).toBe(false);
  });

  it('rejects invalid calendar dates', () => {
    expect(
      transactionFormSchema.safeParse({ type: 'expense', amount: 10000, date: '2026-02-30' })
        .success,
    ).toBe(false);
  });

  it('allows zero opening balance and rejects negative opening balance', () => {
    expect(openingBalanceSchema.safeParse({ openingBalance: 0 }).success).toBe(true);
    expect(openingBalanceSchema.safeParse({ openingBalance: -1 }).success).toBe(false);
  });
});
