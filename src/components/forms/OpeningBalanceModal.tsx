import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { SharedDetailModal } from '@/components/motion';
import { Button } from '@/components/ui/Button';
import { useFinanceStore } from '@/stores/useFinanceStore';
import { formatCompactNumber } from '@/utils/format';
import { openingBalanceSchema, type OpeningBalanceInput } from '@/utils/validation';

export interface OpeningBalanceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function OpeningBalanceModal({ isOpen, onClose }: OpeningBalanceModalProps) {
  const openingBalance = useFinanceStore((s) => s.openingBalance);
  const saveOpeningBalance = useFinanceStore((s) => s.saveOpeningBalance);
  const isSaving = useFinanceStore((s) => s.isSaving);

  const [displayValue, setDisplayValue] = useState('');

  const {
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<OpeningBalanceInput>({
    resolver: zodResolver(openingBalanceSchema),
    defaultValues: { openingBalance },
  });

  useEffect(() => {
    if (!isOpen) return;
    reset({ openingBalance });
    setDisplayValue(openingBalance > 0 ? formatCompactNumber(openingBalance) : '0');
  }, [isOpen, openingBalance, reset]);

  const handleInputChange = (raw: string) => {
    const digitsOnly = raw.replace(/\D/g, '');
    if (!digitsOnly) {
      setDisplayValue('0');
      setValue('openingBalance', 0, { shouldValidate: true });
      return;
    }
    const numeric = Number.parseInt(digitsOnly, 10);
    if (!Number.isSafeInteger(numeric)) return;

    setDisplayValue(formatCompactNumber(numeric));
    setValue('openingBalance', numeric, { shouldValidate: true });
  };

  const onSubmit = async (values: OpeningBalanceInput) => {
    await saveOpeningBalance(values.openingBalance);
    onClose();
  };

  return (
    <SharedDetailModal
      isOpen={isOpen}
      title="Atur Saldo Awal"
      subtitle="Saldo awal digunakan sebagai dasar perhitungan saldo berjalan."
      onClose={onClose}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <label
            htmlFor="opening-balance-input"
            className="mb-1.5 block text-xs font-medium text-ink-muted"
          >
            Nominal Saldo Awal (IDR)
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 font-mono text-sm font-semibold text-ink-subtle">
              Rp
            </span>
            <input
              id="opening-balance-input"
              type="text"
              inputMode="numeric"
              autoFocus
              value={displayValue}
              onChange={(e) => handleInputChange(e.target.value)}
              className="h-12 w-full rounded-xl border border-line bg-surface-subtle pr-4 pl-11 font-display text-xl font-semibold text-ink tabular-nums focus:border-line-strong focus:bg-surface-elevated focus:outline-none"
            />
          </div>
          {errors.openingBalance && (
            <p className="mt-1 text-xs text-expense" role="alert">
              {errors.openingBalance.message}
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose} disabled={isSaving}>
            Batal
          </Button>
          <Button type="submit" variant="primary" disabled={isSaving}>
            {isSaving ? 'Menyimpan...' : 'Simpan Saldo Awal'}
          </Button>
        </div>
      </form>
    </SharedDetailModal>
  );
}
