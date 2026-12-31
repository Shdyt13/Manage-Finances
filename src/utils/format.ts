const idrFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat('id-ID', {
  maximumFractionDigits: 0,
});

export function formatIDR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return idrFormatter.format(safe);
}

export function formatSignedIDR(amount: number, type?: 'income' | 'expense'): string {
  const abs = Math.abs(Math.round(amount));
  if (type === 'income') return `+${idrFormatter.format(abs)}`;
  if (type === 'expense') return `-${idrFormatter.format(abs)}`;
  if (amount > 0) return `+${idrFormatter.format(abs)}`;
  if (amount < 0) return `-${idrFormatter.format(abs)}`;
  return idrFormatter.format(0);
}

export function formatCompactNumber(value: number): string {
  return numberFormatter.format(Math.round(value));
}
