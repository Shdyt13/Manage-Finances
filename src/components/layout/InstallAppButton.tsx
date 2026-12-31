import { useState } from 'react';
import { Download, Monitor, Smartphone } from 'lucide-react';
import { SharedDetailModal } from '@/components/motion';
import { Button } from '@/components/ui/Button';
import { usePwaInstall } from '@/hooks';

export interface InstallAppButtonProps {
  variant?: 'header' | 'sidebar';
}

export function InstallAppButton({ variant = 'header' }: InstallAppButtonProps) {
  const { canPromptInstall, isInstalled, platform, promptInstall } = usePwaInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  // Sembunyikan otomatis jika aplikasi sudah terpasang sebagai shortcut/PWA
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (canPromptInstall) {
      const outcome = await promptInstall();
      if (outcome !== 'unavailable') return;
    }
    setShowGuideModal(true);
  };

  return (
    <>
      {variant === 'sidebar' ? (
        <button
          type="button"
          onClick={() => void handleClick()}
          className="mb-2 flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-3 py-2 text-xs font-medium text-accent-ink shadow-[0_6px_18px_-6px_rgba(59,130,246,0.55)] transition-all hover:brightness-110 cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Instal Shortcut</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => void handleClick()}
          title="Instal shortcut aplikasi"
          aria-label="Instal shortcut aplikasi"
          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-accent px-2.5 text-xs font-medium text-accent-ink shadow-[0_6px_18px_-6px_rgba(59,130,246,0.55)] transition-all hover:brightness-110 cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Instal</span>
        </button>
      )}

      <SharedDetailModal
        isOpen={showGuideModal}
        title="Instal Shortcut Manage Finances"
        subtitle="Browser Anda saat ini belum memicu dialog instalasi otomatis."
        onClose={() => setShowGuideModal(false)}
      >
        <div className="space-y-4 text-xs leading-relaxed text-ink-muted">
          <div className="rounded-xl border border-line bg-surface-subtle p-3.5 space-y-2">
            <p className="flex items-center gap-1.5 font-semibold text-ink">
              {platform === 'desktop' ? (
                <Monitor className="h-4 w-4" />
              ) : (
                <Smartphone className="h-4 w-4" />
              )}
              <span>Cara Memasang Shortcut:</span>
            </p>
            {platform === 'ios' ? (
              <p>
                Di Safari iOS, ketuk tombol <strong className="text-ink">Bagikan (Share)</strong>{' '}
                di bilah bawah, lalu pilih{' '}
                <strong className="text-ink">Tambah ke Layar Utama (Add to Home Screen)</strong>.
              </p>
            ) : platform === 'android' ? (
              <p>
                Di Chrome Android, ketuk menu <strong className="text-ink">⋮</strong> di pojok
                kanan atas, lalu pilih{' '}
                <strong className="text-ink">Instal aplikasi / Tambahkan ke layar utama</strong>.
              </p>
            ) : (
              <p>
                Di Chrome atau Edge desktop, klik ikon <strong className="text-ink">Instal</strong>{' '}
                di sisi kanan address bar (atau buka melalui <code className="font-mono text-ink">npm run preview</code> / HTTPS agar tombol 1-klik aktif otomatis).
              </p>
            )}
          </div>

          <div className="flex justify-end">
            <Button size="sm" variant="primary" onClick={() => setShowGuideModal(false)}>
              Mengerti
            </Button>
          </div>
        </div>
      </SharedDetailModal>
    </>
  );
}
