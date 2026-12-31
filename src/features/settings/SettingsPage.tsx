import { useState } from 'react';
import { Lock, Moon, Shield, Sun, SunMoon, Wallet } from 'lucide-react';
import { OpeningBalanceModal } from '@/components/forms';
import { SharedTabs } from '@/components/motion';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { BackupRestoreSection } from '@/features/backup/BackupRestoreSection';
import { ChangePinModal } from '@/features/security/ChangePinModal';
import { PwaInstallSection } from '@/features/settings/PwaInstallSection';
import { useFinanceStore } from '@/stores/useFinanceStore';
import { usePreferencesStore } from '@/stores/usePreferencesStore';
import { useSecurityStore } from '@/stores/useSecurityStore';
import type { ThemeMode } from '@/types';
import { formatIDR } from '@/utils/format';

const THEME_OPTIONS: { value: ThemeMode; label: string; icon: React.ReactNode }[] = [
  { value: 'adaptive', label: 'Adaptif', icon: <SunMoon className="h-3.5 w-3.5" /> },
  { value: 'light', label: 'Terang', icon: <Sun className="h-3.5 w-3.5" /> },
  { value: 'dark', label: 'Gelap', icon: <Moon className="h-3.5 w-3.5" /> },
];

type AutoLockMinuteOption = '0' | '1' | '5' | '15';

const AUTO_LOCK_OPTIONS: { value: AutoLockMinuteOption; label: string }[] = [
  { value: '0', label: 'Nonaktif' },
  { value: '1', label: '1 mnt' },
  { value: '5', label: '5 mnt' },
  { value: '15', label: '15 mnt' },
];

export function SettingsPage() {
  const theme = usePreferencesStore((s) => s.theme);
  const setTheme = usePreferencesStore((s) => s.setTheme);
  const hideBalances = usePreferencesStore((s) => s.hideBalances);
  const toggleHideBalances = usePreferencesStore((s) => s.toggleHideBalances);

  const openingBalance = useFinanceStore((s) => s.openingBalance);

  const autoLock = useSecurityStore((s) => s.autoLock);
  const updateAutoLock = useSecurityStore((s) => s.updateAutoLock);
  const lockSession = useSecurityStore((s) => s.lockSession);

  const [showOpeningModal, setShowOpeningModal] = useState(false);
  const [showChangePinModal, setShowChangePinModal] = useState(false);

  return (
    <div className="space-y-4">
      {/* Tampilan & Tema */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Tampilan</CardTitle>
            <CardDescription>
              Pilih tema adaptif mengikuti perangkat, atau atur terang/gelap secara manual.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-sm font-medium text-ink">Mode Tema</span>
            <SharedTabs
              layoutId="settings-theme-tabs"
              options={THEME_OPTIONS}
              value={theme}
              onChange={setTheme}
              size="sm"
            />
          </div>

          <div className="flex items-center justify-between border-t border-line pt-4">
            <div>
              <p className="text-sm font-medium text-ink">Sembunyikan Nominal Default</p>
              <p className="text-xs text-ink-muted">
                Masking saldo dan angka ringkasan di layar untuk menjaga privasi.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={hideBalances}
              onClick={toggleHideBalances}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
                hideBalances
                  ? 'border-accent bg-accent'
                  : 'border-line-strong bg-surface-subtle'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 rounded-full transition-transform ${
                  hideBalances
                    ? 'translate-x-5.5 bg-accent-ink'
                    : 'translate-x-1 bg-ink-muted'
                }`}
              />
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Saldo Awal */}
      <Card>
        <CardContent className="flex items-center justify-between gap-3 p-5">
          <div className="flex items-center gap-3">
            <Wallet className="h-4 w-4 text-ink-muted" />
            <div>
              <p className="text-sm font-semibold text-ink">Saldo Awal</p>
              <p className="text-xs text-ink-muted tabular-nums">
                Saat ini:{' '}
                <span className="font-medium text-ink">
                  {hideBalances ? 'Rp ••••••' : formatIDR(openingBalance)}
                </span>
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={() => setShowOpeningModal(true)}>
            Ubah
          </Button>
        </CardContent>
      </Card>

      {/* Keamanan PIN & Session Lock */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Keamanan Aplikasi</CardTitle>
            <CardDescription>
              PIN membatasi akses antarmuka secara lokal (PBKDF2 + salt unik + jeda percobaan gagal).
            </CardDescription>
          </div>
          <Shield className="h-4 w-4 text-income" />
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-medium text-ink">PIN Akses</p>
              <p className="text-xs text-ink-muted">Aktif · Verifikasi lokal Web Crypto API</p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setShowChangePinModal(true)}>
                Ganti PIN
              </Button>
              <Button variant="secondary" size="sm" onClick={lockSession}>
                <Lock className="h-3.5 w-3.5" />
                <span>Kunci</span>
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-2 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-ink">Kunci Otomatis (Tidak Aktif)</p>
              <p className="text-xs text-ink-muted">Kunci aplikasi jika tidak ada interaksi.</p>
            </div>
            <SharedTabs
              layoutId="settings-autolock-tabs"
              options={AUTO_LOCK_OPTIONS}
              value={String(autoLock.inactivityMinutes) as AutoLockMinuteOption}
              onChange={(val) =>
                void updateAutoLock({
                  ...autoLock,
                  inactivityMinutes: Number(val) as 0 | 1 | 5 | 15,
                })
              }
              size="sm"
            />
          </div>

          <div className="flex items-center justify-between border-t border-line pt-4">
            <div>
              <p className="text-sm font-medium text-ink">Kunci Saat Pindah Aplikasi</p>
              <p className="text-xs text-ink-muted">
                Otomatis meminta PIN saat tab/aplikasi kembali dari background.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={autoLock.lockOnBackground}
              onClick={() =>
                void updateAutoLock({
                  ...autoLock,
                  lockOnBackground: !autoLock.lockOnBackground,
                })
              }
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
                autoLock.lockOnBackground
                  ? 'border-accent bg-accent'
                  : 'border-line-strong bg-surface-subtle'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 rounded-full transition-transform ${
                  autoLock.lockOnBackground
                    ? 'translate-x-5.5 bg-accent-ink'
                    : 'translate-x-1 bg-ink-muted'
                }`}
              />
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Backup & Restore */}
      <BackupRestoreSection />

      {/* PWA & Offline */}
      <PwaInstallSection />

      {/* Info Aplikasi */}
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-2 p-5 text-xs text-ink-muted">
          <span>Manage Finances · Local-First PWA (IndexedDB)</span>
          <span className="font-mono text-ink">v1.0.0</span>
        </CardContent>
      </Card>

      <OpeningBalanceModal
        isOpen={showOpeningModal}
        onClose={() => setShowOpeningModal(false)}
      />

      <ChangePinModal
        isOpen={showChangePinModal}
        onClose={() => setShowChangePinModal(false)}
      />
    </div>
  );
}
