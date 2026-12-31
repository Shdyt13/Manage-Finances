import { z } from 'zod';

const LOCAL_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function isValidLocalDate(value: string): boolean {
  if (!LOCAL_DATE_REGEX.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
}

export const transactionFormSchema = z.object({
  type: z.enum(['income', 'expense'], {
    error: 'Pilih jenis transaksi',
  }),
  amount: z
    .number({
      error: 'Nominal wajib diisi berupa angka',
    })
    .int('Nominal harus berupa bilangan bulat Rupiah')
    .positive('Nominal harus lebih besar dari 0')
    .max(Number.MAX_SAFE_INTEGER, 'Nominal melebihi batas aman sistem'),
  date: z
    .string({ error: 'Tanggal wajib diisi' })
    .refine(isValidLocalDate, 'Format tanggal tidak valid (YYYY-MM-DD)'),
  note: z
    .string()
    .max(240, 'Keterangan maksimal 240 karakter')
    .optional(),
});

export type TransactionFormInput = z.infer<typeof transactionFormSchema>;

export const openingBalanceSchema = z.object({
  openingBalance: z
    .number({
      error: 'Saldo awal wajib diisi berupa angka',
    })
    .int('Saldo awal harus berupa bilangan bulat Rupiah')
    .min(0, 'Saldo awal tidak boleh negatif')
    .max(Number.MAX_SAFE_INTEGER, 'Saldo awal melebihi batas aman sistem'),
});

export type OpeningBalanceInput = z.infer<typeof openingBalanceSchema>;
