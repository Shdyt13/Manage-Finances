import { useEffect, useState, type FormEvent } from 'react';
import { AlertTriangle, Eye, EyeOff, Lock, ShieldCheck, Unlock } from 'lucide-react';
import { SharedDetailModal, TextScramble } from '@/components/motion';
import { AmbientMoneyBackground } from '@/components/layout/AmbientMoneyBackground';
import { Badge } from '@/components/ui/Badge';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { Button } from '@/components/ui/Button';
import { securityService } from '@/services';
import { useFinanceStore } from '@/stores/useFinanceStore';
import { useSecurityStore } from '@/stores/useSecurityStore';

export function PinLockScreen() {
  const hasPin = useSecurityStore((s) => s.hasPin);
  const lockedUntil = useSecurityStore((s) => s.lockedUntil);
  const setupPin = useSecurityStore((s) => s.setupPin);
  const unlockWithPin = useSecurityStore((s) => s.unlockWithPin);
  const resetAllData = useSecurityStore((s) => s.resetAllData);
  const bootstrapFinance = useFinanceStore((s) => s.bootstrap);

  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusLabel, setStatusLabel] = useState(hasPin ? 'Terkunci' : 'Setup PIN');
  const [remainingSec, setRemainingSec] = useState(0);
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetConfirmText, setResetConfirmText] = useState('');

  useEffect(() => {
    setStatusLabel(hasPin ? 'Terkunci' : 'Setup PIN');
  }, [hasPin]);

  useEffect(() => {
    if (!lockedUntil) {
      setRemainingSec(0);
      return;
    }

    const updateCountdown = () => {
      const diff = Math.ceil((lockedUntil - Date.now()) / 1000);
      setRemainingSec(diff > 0 ? diff : 0);
    };

    updateCountdown();
    const id = window.setInterval(updateCountdown, 500);
    return () => window.clearInterval(id);
  }, [lockedUntil]);

  const handlePinInput = (value: string, setter: (v: string) => void) => {
    const digits = value.replace(/\D/g, '').slice(0, 12);
    setter(digits);
    setError(null);
  };

  const handleSetupSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const formatError = securityService.validatePinFormat(pin);
    if (formatError) {
      setError(formatError);
      return;
    }
    if (pin !== confirmPin) {
      setError('Konfirmasi PIN tidak cocok.');
      return;
    }

    setIsSubmitting(true);
    try {
      setStatusLabel('Terbuka');
      await setupPin(pin);
    } catch (err) {
      setStatusLabel('Setup PIN');
      setError(err instanceof Error ? err.message : 'Gagal menyimpan PIN.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUnlockSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (remainingSec > 0) return;

    const formatError = securityService.validatePinFormat(pin);
    if (formatError) {
      setError(formatError);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await unlockWithPin(pin);
      if (res.ok) {
        setStatusLabel('Terbuka');
        setPin('');
      } else {
        setError(res.error ?? 'PIN salah.');
        setPin('');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetConfirm = async () => {
    if (resetConfirmText.trim().toUpperCase() !== 'RESET') return;
    setIsSubmitting(true);
    try {
      await resetAllData();
      await bootstrapFinance();
      setShowResetModal(false);
      setResetConfirmText('');
      setPin('');
      setConfirmPin('');
      setError(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-10 text-ink">
      <AmbientMoneyBackground />
      <div className="glass-card relative z-10 w-full max-w-md rounded-2xl p-6 sm:p-7">
        {/* Brand & Status */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <BrandLogo variant="shortcut" className="h-11 w-11 shadow-md" />
            <div>
              <p className="font-display text-base font-bold leading-tight text-ink">
                Manage Finances
              </p>
              <p className="text-[11px] text-ink-subtle">Local-First · Offline-First</p>
            </div>
          </div>

          <Badge variant={statusLabel === 'Terbuka' ? 'income' : 'neutral'}>
            {statusLabel === 'Terbuka' ? (
              <Unlock className="h-3 w-3" />
            ) : (
              <Lock className="h-3 w-3" />
            )}
            <TextScramble text={statusLabel} charset="alphanumeric" durationMs={240} />
          </Badge>
        </div>

        {/* Form */}
        {!hasPin ? (
          <form onSubmit={handleSetupSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <h1 className="font-display text-xl font-semibold text-ink">Buat PIN Akses</h1>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                Gunakan minimal 6 digit angka (disarankan 8+ digit). PIN diverifikasi lokal dengan
                PBKDF2 dan tidak pernah disimpan dalam bentuk plaintext.
              </p>
            </div>

            <div>
              <label htmlFor="setup-pin" className="mb-1.5 block text-xs font-medium text-ink-muted">
                PIN Baru (6–12 digit)
              </label>
              <div className="relative">
                <input
                  id="setup-pin"
                  name="mf_pin_setup"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  data-lpignore="true"
                  data-1p-ignore="true"
                  data-form-type="other"
                  value={pin}
                  onChange={(e) => handlePinInput(e.target.value, setPin)}
                  placeholder="Minimal 6 digit angka"
                  className={`h-11 w-full rounded-xl border border-line bg-surface-subtle pr-10 pl-3.5 font-mono text-base tracking-[0.2em] text-ink placeholder:tracking-normal placeholder:font-sans placeholder:text-sm focus:border-line-strong focus:bg-surface-elevated focus:outline-none ${!showPin && pin.length > 0 ? 'pin-masked' : ''}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPin((v) => !v)}
                  aria-label={showPin ? 'Sembunyikan PIN' : 'Tampilkan PIN'}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 p-1 text-ink-subtle hover:text-ink cursor-pointer"
                >
                  {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="confirm-pin"
                className="mb-1.5 block text-xs font-medium text-ink-muted"
              >
                Konfirmasi PIN
              </label>
              <input
                id="confirm-pin"
                name="mf_pin_confirm"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                data-lpignore="true"
                data-1p-ignore="true"
                data-form-type="other"
                value={confirmPin}
                onChange={(e) => handlePinInput(e.target.value, setConfirmPin)}
                placeholder="Ulangi PIN yang sama"
                className={`h-11 w-full rounded-xl border border-line bg-surface-subtle px-3.5 font-mono text-base tracking-[0.2em] text-ink placeholder:tracking-normal placeholder:font-sans placeholder:text-sm focus:border-line-strong focus:bg-surface-elevated focus:outline-none ${!showPin && confirmPin.length > 0 ? 'pin-masked' : ''}`}
              />
            </div>

            {error && (
              <p className="text-xs text-expense" role="alert">
                {error}
              </p>
            )}

            <Button type="submit" variant="primary" size="lg" className="w-full" disabled={isSubmitting}>
              <ShieldCheck className="h-4 w-4" />
              {isSubmitting ? 'Menyimpan PIN...' : 'Simpan PIN & Masuk'}
            </Button>

            <p className="rounded-xl border border-line bg-surface-subtle p-3 text-[11px] leading-relaxed text-ink-muted">
              Catatan keamanan: PIN membatasi akses antarmuka di perangkat ini dan bukan enkripsi
              penuh IndexedDB. Gunakan fitur Backup Terenkripsi (AES-GCM) untuk perlindungan file
              eksternal.
            </p>
          </form>
        ) : (
          <form onSubmit={handleUnlockSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <h1 className="font-display text-xl font-semibold text-ink">Masukkan PIN</h1>
              <p className="mt-1 text-xs text-ink-muted">
                Buka kunci untuk mengakses catatan keuangan lokal Anda.
              </p>
            </div>

            <div>
              <label htmlFor="unlock-pin" className="sr-only">
                PIN Akses
              </label>
              <div className="relative">
                <input
                  id="unlock-pin"
                  name="mf_pin_access"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  data-lpignore="true"
                  data-1p-ignore="true"
                  data-form-type="other"
                  disabled={remainingSec > 0 || isSubmitting}
                  value={pin}
                  onChange={(e) => handlePinInput(e.target.value, setPin)}
                  placeholder="Masukkan PIN Anda"
                  className={`h-12 w-full rounded-xl border border-line bg-surface-subtle pr-10 pl-3.5 font-mono text-lg tracking-[0.25em] text-ink placeholder:tracking-normal placeholder:font-sans placeholder:text-sm focus:border-line-strong focus:bg-surface-elevated focus:outline-none disabled:opacity-60 ${!showPin && pin.length > 0 ? 'pin-masked' : ''}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPin((v) => !v)}
                  aria-label={showPin ? 'Sembunyikan PIN' : 'Tampilkan PIN'}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 p-1 text-ink-subtle hover:text-ink cursor-pointer"
                >
                  {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {remainingSec > 0 && (
              <div
                className="flex items-center gap-2 rounded-xl border border-expense/30 bg-expense-soft px-3 py-2.5 text-xs text-expense"
                role="alert"
              >
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>
                  Akses ditunda sementara. Coba lagi dalam{' '}
                  <strong className="font-mono tabular-nums">{remainingSec} detik</strong>.
                </span>
              </div>
            )}

            {error && remainingSec === 0 && (
              <p className="text-xs text-expense" role="alert">
                {error}
              </p>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              disabled={remainingSec > 0 || isSubmitting || pin.length < 6}
            >
              {isSubmitting ? 'Memverifikasi...' : 'Buka Aplikasi'}
            </Button>

            <div className="pt-1 text-center">
              <button
                type="button"
                onClick={() => setShowResetModal(true)}
                className="text-xs font-medium text-ink-muted underline-offset-4 hover:text-ink hover:underline cursor-pointer"
              >
                Lupa PIN? Lihat prosedur pemulihan
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Recovery / Reset Modal */}
      <SharedDetailModal
        isOpen={showResetModal}
        title="Prosedur Pemulihan Lupa PIN"
        subtitle="Aplikasi berjalan 100% lokal tanpa server pemulihan PIN."
        onClose={() => {
          setShowResetModal(false);
          setResetConfirmText('');
        }}
      >
        <div className="space-y-4">
          <div className="rounded-xl border border-expense/30 bg-expense-soft p-3.5 text-xs leading-relaxed text-expense">
            Mereset PIN akan menghapus seluruh data lokal (transaksi, saldo awal, dan PIN) pada
            browser ini. Setelah reset, Anda dapat membuat PIN baru dan memulihkan transaksi dari
            file backup JSON eksternal.
          </div>

          <div>
            <label
              htmlFor="reset-confirm"
              className="mb-1.5 block text-xs font-medium text-ink-muted"
            >
              Ketik <strong className="font-mono text-ink">RESET</strong> untuk mengonfirmasi:
            </label>
            <input
              id="reset-confirm"
              type="text"
              value={resetConfirmText}
              onChange={(e) => setResetConfirmText(e.target.value)}
              placeholder="RESET"
              className="h-10 w-full rounded-xl border border-line bg-surface-subtle px-3 font-mono text-sm text-ink focus:border-line-strong focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setShowResetModal(false);
                setResetConfirmText('');
              }}
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="expense"
              disabled={resetConfirmText.trim().toUpperCase() !== 'RESET' || isSubmitting}
              onClick={handleResetConfirm}
            >
              Reset Data &amp; PIN
            </Button>
          </div>
        </div>
      </SharedDetailModal>
    </div>
  );
}
