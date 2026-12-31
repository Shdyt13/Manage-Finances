import { useState } from 'react';
import { HardDrive, Lock, Moon, Sun, SunMoon, Wallet } from 'lucide-react';
import { OpeningBalanceModal } from '@/components/forms';
import { SharedTabs } from '@/components/motion';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { useFinanceStore } from '@/stores/useFinanceStore';
import { usePreferencesStore } from '@/stores/usePreferencesStore';
import type { ThemeMode } from '@/types';
import { formatIDR } from '@/utils/format';

const THEME_OPTIONS: { value: ThemeMode; label: string; icon: React.ReactNode }[] = [
  { value: 'adaptive', label: 'Adaptif', icon: <SunMoon className="h-3.5 w-3.5" /> },
  { value: 'light', label: 'Terang', icon: <Sun className="h-3.5 w-3.5" /> },
  { value: 'dark', label: 'Gelap', icon: <Moon className="h-3.5 w-3.5" /> },
];

export function SettingsPage() {
  const theme = usePreferencesStore((s) => s.theme);
  const setTheme = usePreferencesStore((s) => s.setTheme);
  const hideBalances = usePreferencesStore((s) => s.hideBalances);
  const toggleHideBalances = usePreferencesStore((s) => s.toggleHideBalances);

  const openingBalance = useFinanceStore((s) => s.openingBalance);
  const storageInfo = useFinanceStore((s) => s.storageInfo);

  const [showOpeningModal, setShowOpeningModal] = useState(false);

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

      {/* Keuangan, Keamanan & Backup */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Keuangan, Keamanan &amp; Backup</CardTitle>
            <CardDescription>
              Pengaturan saldo awal aktif. Keamanan PIN dan Backup/Restore menyusul di Phase 4.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="divide-y divide-line">
          <div className="flex items-center justify-between gap-3 py-3 first:pt-0">
            <div className="flex items-center gap-3">
              <Wallet className="h-4 w-4 text-ink-muted" />
              <div>
                <p className="text-sm font-medium text-ink">Saldo Awal</p>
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
          </div>

          <div className="flex items-center justify-between py-3">
            <div className="flex items-center gap-3">
              <Lock className="h-4 w-4 text-ink-muted" />
              <div>
                <p className="text-sm font-medium text-ink">Keamanan PIN</p>
                <p className="text-xs text-ink-muted">Minimal 6 digit, PBKDF2 + auto-lock</p>
              </div>
            </div>
            <Badge variant="neutral">Phase 4</Badge>
          </div>

          <div className="flex items-center justify-between py-3 last:pb-0">
            <div className="flex items-center gap-3">
              <HardDrive className="h-4 w-4 text-ink-muted" />
              <div>
                <p className="text-sm font-medium text-ink">Backup &amp; Restore</p>
                <p className="text-xs text-ink-muted">
                  Snapshot internal, ekspor JSON &amp; restore
                  {storageInfo?.supported && (
                    <span> · Storage terpakai {storageInfo.percentUsed}%</span>
                  )}
                </p>
              </div>
            </div>
            <Badge variant="neutral">Phase 4</Badge>
          </div>
        </CardContent>
      </Card>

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
    </div>
  );
}
