import { CheckCircle2, Download, Monitor, Smartphone } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { useOnlineStatus, usePwaInstall } from '@/hooks';

export function PwaInstallSection() {
  const isOnline = useOnlineStatus();
  const { canPromptInstall, isInstalled, platform, promptInstall } = usePwaInstall();

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Aplikasi &amp; Mode Offline (PWA)</CardTitle>
          <CardDescription>
            Instal Manage Finances di perangkat untuk akses lebih cepat dan penggunaan offline.
          </CardDescription>
        </div>
        <Badge variant={isOnline ? 'income' : 'neutral'}>
          {isOnline ? 'Online' : 'Offline'}
        </Badge>
      </CardHeader>

      <CardContent className="space-y-3.5 text-xs">
        {isInstalled ? (
          <div className="flex items-center gap-2 rounded-xl border border-income/30 bg-income-soft px-3.5 py-2.5 text-income">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>Manage Finances sudah terpasang dan berjalan dalam mode standalone.</span>
          </div>
        ) : canPromptInstall ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface-subtle p-3.5">
            <div>
              <p className="font-medium text-ink">Siap Diinstal di Perangkat Ini</p>
              <p className="mt-0.5 text-ink-muted">
                Pasang ikon langsung ke layar utama atau desktop.
              </p>
            </div>
            <Button size="sm" variant="primary" onClick={() => void promptInstall()}>
              <Download className="h-3.5 w-3.5" />
              <span>Instal Aplikasi</span>
            </Button>
          </div>
        ) : (
          <div className="space-y-2 rounded-xl border border-line bg-surface-subtle p-3.5 text-ink-muted">
            <p className="flex items-center gap-1.5 font-semibold text-ink">
              {platform === 'desktop' ? (
                <Monitor className="h-3.5 w-3.5" />
              ) : (
                <Smartphone className="h-3.5 w-3.5" />
              )}
              <span>Panduan Instalasi Manual</span>
            </p>
            {platform === 'ios' ? (
              <p className="leading-relaxed">
                Di Safari iOS, ketuk tombol <strong className="text-ink">Bagikan (Share)</strong>{' '}
                di bilah bawah, lalu pilih{' '}
                <strong className="text-ink">Tambah ke Layar Utama (Add to Home Screen)</strong>.
              </p>
            ) : platform === 'android' ? (
              <p className="leading-relaxed">
                Di Chrome Android, ketuk menu <strong className="text-ink">⋮</strong> di pojok
                kanan atas, lalu pilih{' '}
                <strong className="text-ink">Instal aplikasi / Tambahkan ke layar utama</strong>.
              </p>
            ) : (
              <p className="leading-relaxed">
                Di Chrome atau Edge desktop, klik ikon{' '}
                <strong className="text-ink">Instal</strong> di sisi kanan address bar untuk
                memasang aplikasi.
              </p>
            )}
          </div>
        )}

        <p className="text-[11px] leading-relaxed text-ink-subtle">
          Seluruh transaksi tersimpan di IndexedDB perangkat (bukan Cache Storage). Pembaruan versi
          aplikasi tidak menghapus database lokal Anda.
        </p>
      </CardContent>
    </Card>
  );
}
