import { useRegisterSW } from 'virtual:pwa-register/react';
import { RefreshCw, WifiOff, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useOnlineStatus } from '@/hooks';

export function PwaStatusBanner() {
  const isOnline = useOnlineStatus();
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW();

  if (isOnline && !needRefresh && !offlineReady) {
    return null;
  }

  return (
    <div className="mb-4 space-y-2">
      {!isOnline && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-line bg-surface-elevated px-3.5 py-2.5 text-xs text-ink-muted"
        >
          <WifiOff className="h-3.5 w-3.5 shrink-0 text-ink" />
          <span>
            <strong className="font-medium text-ink">Mode Offline</strong> — pencatatan transaksi
            dan laporan tetap berjalan menggunakan database lokal.
          </span>
        </div>
      )}

      {needRefresh && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line-strong bg-surface-elevated px-3.5 py-3 text-xs"
        >
          <div className="flex items-center gap-2">
            <RefreshCw className="h-3.5 w-3.5 shrink-0 text-income" />
            <span className="text-ink">
              Versi aplikasi baru tersedia. Perbarui kapan saja tanpa menghapus data lokal.
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Button
              size="sm"
              variant="ghost"
              className="h-7 px-2.5 text-xs"
              onClick={() => setNeedRefresh(false)}
            >
              Nanti
            </Button>
            <Button
              size="sm"
              variant="primary"
              className="h-7 px-3 text-xs"
              onClick={() => void updateServiceWorker(true)}
            >
              Perbarui
            </Button>
          </div>
        </div>
      )}

      {offlineReady && !needRefresh && (
        <div
          role="status"
          className="flex items-center justify-between gap-2 rounded-xl border border-income/30 bg-income-soft px-3.5 py-2.5 text-xs text-income"
        >
          <span>Aplikasi siap digunakan tanpa koneksi internet (Offline-First aktif).</span>
          <button
            type="button"
            onClick={() => setOfflineReady(false)}
            aria-label="Tutup pemberitahuan"
            className="p-0.5 hover:opacity-75 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
