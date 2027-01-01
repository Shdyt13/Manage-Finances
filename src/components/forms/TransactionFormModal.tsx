import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowDownLeft, ArrowUpRight, Calendar, FileText } from 'lucide-react';
import { SharedDetailModal, SharedTabs } from '@/components/motion';
import { Button } from '@/components/ui/Button';
import { useFinanceStore } from '@/stores/useFinanceStore';
import type { Transaction, TransactionType } from '@/types';
import { getLocalDateString } from '@/utils/date';
import { formatCompactNumber } from '@/utils/format';
import { transactionFormSchema, type TransactionFormInput } from '@/utils/validation';

const TYPE_OPTIONS: { value: TransactionType; label: string; icon: React.ReactNode }[] = [
  { value: 'expense', label: 'Pengeluaran', icon: <ArrowUpRight className="h-3.5 w-3.5 text-expense" /> },
  { value: 'income', label: 'Pemasukan', icon: <ArrowDownLeft className="h-3.5 w-3.5 text-income" /> },
];

const QUICK_AMOUNTS = [10_000, 25_000, 50_000, 100_000];

export interface TransactionFormModalProps {
  isOpen: boolean;
  mode: 'create' | 'edit';
  defaultType?: TransactionType;
  transaction?: Transaction | null;
  layoutId?: string;
  onClose: () => void;
}

export function TransactionFormModal({
  isOpen,
  mode,
  defaultType = 'expense',
  transaction,
  layoutId,
  onClose,
}: TransactionFormModalProps) {
  const addTransaction = useFinanceStore((s) => s.addTransaction);
  const updateTransaction = useFinanceStore((s) => s.updateTransaction);
  const isSaving = useFinanceStore((s) => s.isSaving);

  const [amountDisplay, setAmountDisplay] = useState('');
  const amountInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<TransactionFormInput>({
    resolver: zodResolver(transactionFormSchema),
    defaultValues: {
      type: defaultType,
      amount: 0,
      date: getLocalDateString(),
      note: '',
    },
  });

  const selectedType = watch('type');

  useEffect(() => {
    if (!isOpen) return;

    if (mode === 'edit' && transaction) {
      reset({
        type: transaction.type,
        amount: transaction.amount,
        date: transaction.date,
        note: transaction.note ?? '',
      });
      setAmountDisplay(formatCompactNumber(transaction.amount));
    } else {
      reset({
        type: defaultType,
        amount: 0,
        date: getLocalDateString(),
        note: '',
      });
      setAmountDisplay('');
    }

    // Fokus otomatis hanya pada desktop setelah animasi buka selesai agar tidak memicu lag keyboard mobile
    const isFinePointer =
      typeof window !== 'undefined' && window.matchMedia?.('(pointer: fine)').matches;
    if (!isFinePointer) return;

    const timer = window.setTimeout(() => {
      amountInputRef.current?.focus();
    }, 210);
    return () => window.clearTimeout(timer);
  }, [isOpen, mode, transaction, defaultType, reset]);

  const handleAmountChange = (raw: string) => {
    const digitsOnly = raw.replace(/\D/g, '');
    if (!digitsOnly) {
      setAmountDisplay('');
      setValue('amount', 0, { shouldValidate: true });
      return;
    }

    const numeric = Number.parseInt(digitsOnly, 10);
    if (!Number.isSafeInteger(numeric)) return;

    setAmountDisplay(formatCompactNumber(numeric));
    setValue('amount', numeric, { shouldValidate: true });
  };

  const handleQuickAmount = (value: number) => {
    setAmountDisplay(formatCompactNumber(value));
    setValue('amount', value, { shouldValidate: true });
  };

  const onSubmit = async (values: TransactionFormInput) => {
    if (mode === 'edit' && transaction) {
      await updateTransaction(transaction.id, values);
    } else {
      await addTransaction(values);
    }
    onClose();
  };

  return (
    <SharedDetailModal
      isOpen={isOpen}
      layoutId={layoutId}
      title={mode === 'edit' ? 'Edit Transaksi' : 'Catat Transaksi'}
      subtitle="Nominal disimpan dalam integer Rupiah (IDR) secara lokal."
      onClose={onClose}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {/* Jenis Transaksi */}
        <div>
          <label className="mb-1.5 block text-xs font-medium text-ink-muted">
            Jenis Transaksi
          </label>
          <SharedTabs
            layoutId="txn-form-type-tabs"
            options={TYPE_OPTIONS}
            value={selectedType}
            onChange={(val) => setValue('type', val, { shouldValidate: true })}
            className="w-full grid grid-cols-2"
          />
        </div>

        {/* Nominal */}
        <div>
          <label htmlFor="txn-amount" className="mb-1.5 block text-xs font-medium text-ink-muted">
            Nominal (IDR) <span className="text-expense">*</span>
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 font-mono text-sm font-semibold text-ink-subtle">
              Rp
            </span>
            <input
              ref={amountInputRef}
              id="txn-amount"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={amountDisplay}
              onChange={(e) => handleAmountChange(e.target.value)}
              placeholder="0"
              className="h-12 w-full rounded-xl border border-line bg-surface-subtle pr-4 pl-11 font-display text-xl font-semibold text-ink tabular-nums placeholder:text-ink-subtle/60 focus:border-line-strong focus:bg-surface-elevated focus:outline-none"
            />
          </div>
          {errors.amount && (
            <p className="mt-1 text-xs text-expense" role="alert">
              {errors.amount.message}
            </p>
          )}

          {/* Quick Amount Chips */}
          <div className="mt-2 flex flex-wrap gap-1.5">
            {QUICK_AMOUNTS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => handleQuickAmount(preset)}
                className="rounded-lg border border-line bg-surface-subtle px-2.5 py-1 text-xs font-medium text-ink-muted tabular-nums transition-colors hover:border-line-strong hover:text-ink cursor-pointer"
              >
                +{preset / 1000}rb
              </button>
            ))}
          </div>
        </div>

        {/* Tanggal */}
        <div>
          <label htmlFor="txn-date" className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-ink-muted">
            <Calendar className="h-3.5 w-3.5" />
            Tanggal <span className="text-expense">*</span>
          </label>
          <input
            id="txn-date"
            type="date"
            {...register('date')}
            className="h-10 w-full rounded-xl border border-line bg-surface-elevated px-3 text-sm text-ink tabular-nums focus:border-line-strong focus:outline-none"
          />
          {errors.date && (
            <p className="mt-1 text-xs text-expense" role="alert">
              {errors.date.message}
            </p>
          )}
        </div>

        {/* Keterangan Opsional */}
        <div>
          <label htmlFor="txn-note" className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-ink-muted">
            <FileText className="h-3.5 w-3.5" />
            Keterangan <span className="text-ink-subtle">(opsional)</span>
          </label>
          <input
            id="txn-note"
            type="text"
            placeholder="Contoh: Makan siang, pembayaran proyek..."
            {...register('note')}
            className="h-10 w-full rounded-xl border border-line bg-surface-elevated px-3 text-sm text-ink placeholder:text-ink-subtle focus:border-line-strong focus:outline-none"
          />
          {errors.note && (
            <p className="mt-1 text-xs text-expense" role="alert">
              {errors.note.message}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose} disabled={isSaving}>
            Batal
          </Button>
          <Button
            type="submit"
            variant={selectedType === 'income' ? 'income' : 'expense'}
            disabled={isSaving}
          >
            {isSaving
              ? 'Menyimpan...'
              : mode === 'edit'
                ? 'Simpan Perubahan'
                : 'Simpan Transaksi'}
          </Button>
        </div>
      </form>
    </SharedDetailModal>
  );
}
