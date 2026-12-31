import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeftRight,
  BarChart3,
  Eye,
  EyeOff,
  HardDrive,
  LayoutDashboard,
  Lock,
  Moon,
  Settings,
  Sun,
  SunMoon,
} from 'lucide-react';
import { usePreferencesStore } from '@/stores/usePreferencesStore';
import { useSecurityStore } from '@/stores/useSecurityStore';
import { PwaStatusBanner } from '@/components/layout/PwaStatusBanner';
import { InstallAppButton } from '@/components/layout/InstallAppButton';
import { AmbientMoneyBackground } from '@/components/layout/AmbientMoneyBackground';
import { ElasticScrollArea } from '@/components/layout/ElasticScrollArea';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { cn } from '@/utils/cn';
import type { ThemeMode } from '@/types';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/transactions', label: 'Transaksi', icon: ArrowLeftRight, end: false },
  { to: '/reports', label: 'Laporan', icon: BarChart3, end: false },
  { to: '/settings', label: 'Pengaturan', icon: Settings, end: false },
] as const;

const THEME_ORDER: ThemeMode[] = ['adaptive', 'light', 'dark'];

const THEME_META: Record<ThemeMode, { label: string; icon: typeof SunMoon }> = {
  adaptive: { label: 'Tema Adaptif', icon: SunMoon },
  light: { label: 'Tema Terang', icon: Sun },
  dark: { label: 'Tema Gelap', icon: Moon },
};

export function AppShell() {
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const theme = usePreferencesStore((s) => s.theme);
  const setTheme = usePreferencesStore((s) => s.setTheme);
  const hideBalances = usePreferencesStore((s) => s.hideBalances);
  const toggleHideBalances = usePreferencesStore((s) => s.toggleHideBalances);
  const lockSession = useSecurityStore((s) => s.lockSession);

  const cycleTheme = () => {
    const nextIdx = (THEME_ORDER.indexOf(theme) + 1) % THEME_ORDER.length;
    setTheme(THEME_ORDER[nextIdx]);
  };

  const ThemeIcon = THEME_META[theme].icon;

  const currentNav =
    NAV_ITEMS.find((item) =>
      item.end ? location.pathname === item.to : location.pathname.startsWith(item.to),
    ) ?? NAV_ITEMS[0];

  return (
    <div className="relative flex h-dvh w-full overflow-hidden text-ink">
      <AmbientMoneyBackground />

      {/* Desktop & Tablet Frosted Glass Sidebar (Terkunci penuh setinggi layar) */}
      <aside className="glass-panel relative z-10 hidden h-full w-64 shrink-0 flex-col border-r md:flex">
        <div className="flex h-16 shrink-0 items-center gap-3 border-b border-line px-5">
          <BrandLogo variant="shortcut" className="h-9 w-9 shadow-sm" />
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-bold leading-tight text-ink">
              Manage Finances
            </p>
            <p className="truncate text-[11px] text-ink-subtle">Local-First · Offline-First</p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto space-y-1 p-3" aria-label="Navigasi utama">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = item.end
              ? location.pathname === item.to
              : location.pathname.startsWith(item.to);

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={cn(
                  'relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                  isActive ? 'text-brand-blue' : 'text-ink-muted hover:text-ink',
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="desktop-nav-active"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 420, damping: 34 }
                    }
                    className="absolute inset-0 rounded-xl border border-brand-blue/25 bg-brand-blue-soft"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4 shrink-0" />
                <span className="relative z-10">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="shrink-0 border-t border-line p-4">
          <InstallAppButton variant="sidebar" />
          <div className="glass-subtle flex items-center gap-2 rounded-xl px-3 py-2 text-xs text-ink-muted">
            <HardDrive className="h-3.5 w-3.5 shrink-0 text-income" />
            <span className="truncate">IndexedDB Lokal · v1.0.0</span>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="relative z-10 flex h-full min-w-0 flex-1 flex-col overflow-hidden">
        {/* Top Frosted Glass Header (Terkunci di atas, tidak ikut tergeser) */}
        <header className="glass-panel z-30 flex h-14 shrink-0 items-center justify-between border-b px-4 md:h-16 md:px-8">
          <div className="flex items-center gap-2.5">
            <BrandLogo variant="shortcut" className="h-8 w-8 shadow-sm md:hidden" />
            <h1 className="font-display text-base font-bold text-ink md:text-lg">
              {currentNav.label}
            </h1>
          </div>

          <div className="flex items-center gap-1.5">
            <InstallAppButton variant="header" />
            <button
              type="button"
              onClick={toggleHideBalances}
              title={hideBalances ? 'Tampilkan nominal' : 'Sembunyikan nominal'}
              aria-label={hideBalances ? 'Tampilkan nominal' : 'Sembunyikan nominal'}
              className="glass-card inline-flex h-9 items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium text-ink-muted transition-colors hover:border-brand-blue/35 hover:text-ink cursor-pointer"
            >
              {hideBalances ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              <span className="hidden sm:inline">
                {hideBalances ? 'Tersembunyi' : 'Privasi'}
              </span>
            </button>

            <button
              type="button"
              onClick={cycleTheme}
              title={THEME_META[theme].label}
              aria-label={THEME_META[theme].label}
              className="glass-card inline-flex h-9 w-9 items-center justify-center rounded-xl text-ink-muted transition-colors hover:border-brand-blue/35 hover:text-ink cursor-pointer"
            >
              <ThemeIcon className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={lockSession}
              title="Kunci aplikasi"
              aria-label="Kunci aplikasi"
              className="glass-card inline-flex h-9 w-9 items-center justify-center rounded-xl text-ink-muted transition-colors hover:border-brand-blue/35 hover:text-ink cursor-pointer"
            >
              <Lock className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Scrollable Page Content Area dengan pantulan halus di batas atas & bawah */}
        <ElasticScrollArea className="flex-1 overflow-y-auto overscroll-y-contain">
          <div className="mx-auto w-full max-w-4xl px-4 pt-5 pb-8 md:px-8 md:pt-7 md:pb-12">
            <PwaStatusBanner />
            <Outlet />
          </div>
        </ElasticScrollArea>

        {/* Mobile Frosted Glass Bottom Navigation (Terkunci di bawah) */}
        <nav
          aria-label="Navigasi bawah"
          className="glass-panel z-40 shrink-0 border-t px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:hidden"
        >
          <div className="mx-auto grid max-w-md grid-cols-4 gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = item.end
                ? location.pathname === item.to
                : location.pathname.startsWith(item.to);

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={cn(
                    'relative flex flex-col items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-medium transition-colors',
                    isActive ? 'text-brand-blue' : 'text-ink-muted',
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="mobile-nav-active"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 460, damping: 36 }
                      }
                      className="absolute inset-0 rounded-xl border border-brand-blue/25 bg-brand-blue-soft"
                    />
                  )}
                  <Icon className="relative z-10 h-4 w-4" />
                  <span className="relative z-10">{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
