import { useState, type FormEvent } from 'react';
import { SharedDetailModal } from '@/components/motion';
import { Button } from '@/components/ui/Button';
import { securityService } from '@/services';

export interface ChangePinModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ChangePinModal({ isOpen, onClose }: ChangePinModalProps) {
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const resetForm = () => {
    setCurrentPin('');
    setNewPin('');
    setConfirmPin('');
    setError(null);
    setSuccess(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const formatErr = securityService.validatePinFormat(newPin);
    if (formatErr) {
      setError(formatErr);
      return;
    }
    if (newPin !== confirmPin) {
      setError('Konfirmasi PIN baru tidak cocok.');
      return;
    }

    setIsSaving(true);
    try {
      await securityService.changePin(currentPin, newPin);
      setSuccess(true);
      window.setTimeout(() => {
        handleClose();
      }, 900);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengganti PIN.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SharedDetailModal
      isOpen={isOpen}
      title="Ganti PIN Akses"
      subtitle="Masukkan PIN saat ini dan PIN baru (6–12 digit angka)."
      onClose={handleClose}
    >
      <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
        <div>
          <label htmlFor="old-pin" className="mb-1 block text-xs font-medium text-ink-muted">
            PIN Saat Ini
          </label>
          <input
            id="old-pin"
            name="mf_pin_old"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            spellCheck={false}
            data-lpignore="true"
            data-1p-ignore="true"
            value={currentPin}
            onChange={(e) => setCurrentPin(e.target.value.replace(/\D/g, '').slice(0, 12))}
            className={`h-10 w-full rounded-xl border border-line bg-surface-subtle px-3 font-mono text-sm tracking-[0.2em] text-ink focus:border-line-strong focus:outline-none ${currentPin.length > 0 ? 'pin-masked' : ''}`}
          />
        </div>

        <div>
          <label htmlFor="new-pin" className="mb-1 block text-xs font-medium text-ink-muted">
            PIN Baru (minimal 6 digit)
          </label>
          <input
            id="new-pin"
            name="mf_pin_new"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            spellCheck={false}
            data-lpignore="true"
            data-1p-ignore="true"
            value={newPin}
            onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 12))}
            className={`h-10 w-full rounded-xl border border-line bg-surface-subtle px-3 font-mono text-sm tracking-[0.2em] text-ink focus:border-line-strong focus:outline-none ${newPin.length > 0 ? 'pin-masked' : ''}`}
          />
        </div>

        <div>
          <label htmlFor="confirm-new-pin" className="mb-1 block text-xs font-medium text-ink-muted">
            Konfirmasi PIN Baru
          </label>
          <input
            id="confirm-new-pin"
            name="mf_pin_new_confirm"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            spellCheck={false}
            data-lpignore="true"
            data-1p-ignore="true"
            value={confirmPin}
            onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 12))}
            className={`h-10 w-full rounded-xl border border-line bg-surface-subtle px-3 font-mono text-sm tracking-[0.2em] text-ink focus:border-line-strong focus:outline-none ${confirmPin.length > 0 ? 'pin-masked' : ''}`}
          />
        </div>

        {error && (
          <p className="text-xs text-expense" role="alert">
            {error}
          </p>
        )}

        {success && (
          <p className="text-xs font-medium text-income" role="status">
            PIN berhasil diperbarui.
          </p>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={handleClose} disabled={isSaving}>
            Batal
          </Button>
          <Button type="submit" variant="primary" disabled={isSaving || success}>
            {isSaving ? 'Menyimpan...' : 'Simpan PIN Baru'}
          </Button>
        </div>
      </form>
    </SharedDetailModal>
  );
}
