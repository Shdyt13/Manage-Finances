import { useEffect, useState } from 'react';
import { RefreshCw, WifiOff, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useOnlineStatus } from '@/hooks';

export function PwaStatusBanner() {
  const isOnline = useOnlineStatus();
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);
  const [offlineReady, setOfflineReady] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

    let isMounted = true;

    const register = async () => {
      try {
        const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' });

        if (reg.waiting && isMounted) {
          setWaitingWorker(reg.waiting);
        }

        reg.addEventListener('updatefound', () => {
          const newWorker = reg.installing;
          if (!newWorker) return;
          newWorker.addEventListener('statechange', () => {
            if (!isMounted) return;
            if (newWorker.state === 'installed') {
              if (navigator.serviceWorker.controller) {
                setWaitingWorker(newWorker);
              } else {
                setOfflineReady(true);
              }
            }
          });
        });
      } catch {
        // Ignore registration failures on unsupported contexts
      }
    };

    const handleControllerChange = () => {
      window.location.reload();
    };

    navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange);
    void register();

    return () => {
      isMounted = false;
      navigator.serviceWorker.removeEventListener('controllerchange', handleControllerChange);
    };
  }, []);

  const handleApplyUpdate = () => {
    if (!waitingWorker) return;
    waitingWorker.postMessage({ type: 'SKIP_WAITING' });
  };

  if (isOnline && !waitingWorker && !offlineReady) {
    return null;
  }

  return (
    <div className="mb-4 space-y-2">
      {!isOnline && (
        <div
          role="status"
          className="glass-card flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs text-ink-muted"
        >
          <WifiOff className="h-3.5 w-3.5 shrink-0 text-ink" />
          <span>
            <strong className="font-medium text-ink">Mode Offline</strong> — pencatatan transaksi
            dan laporan tetap berjalan menggunakan database lokal.
          </span>
        </div>
      )}

      {waitingWorker && (
        <div
          role="status"
          className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-xl border-brand-blue/30 px-3.5 py-3 text-xs"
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
              onClick={() => setWaitingWorker(null)}
            >
              Nanti
            </Button>
            <Button
              size="sm"
              variant="primary"
              className="h-7 px-3 text-xs"
              onClick={handleApplyUpdate}
            >
              Perbarui
            </Button>
          </div>
        </div>
      )}

      {offlineReady && !waitingWorker && (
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
