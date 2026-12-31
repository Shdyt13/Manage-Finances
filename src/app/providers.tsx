import { useEffect, type ReactNode } from 'react';
import { MotionConfig } from 'framer-motion';
import { PinLockScreen } from '@/features/security/PinLockScreen';
import { useAutoLock, usePwaInstallListener, useThemeSync } from '@/hooks';
import { backupService } from '@/services';
import { useFinanceStore } from '@/stores/useFinanceStore';
import { useSecurityStore } from '@/stores/useSecurityStore';

export function AppProviders({ children }: { children: ReactNode }) {
  useThemeSync();
  useAutoLock();
  usePwaInstallListener();

  const isSecurityInitialized = useSecurityStore((s) => s.isInitialized);
  const isUnlocked = useSecurityStore((s) => s.isUnlocked);
  const initSecurity = useSecurityStore((s) => s.initSecurity);

  const isFinanceLoaded = useFinanceStore((s) => s.isLoaded);
  const bootstrapFinance = useFinanceStore((s) => s.bootstrap);

  useEffect(() => {
    if (!isSecurityInitialized) {
      void initSecurity();
    }
  }, [isSecurityInitialized, initSecurity]);

  useEffect(() => {
    if (isUnlocked && !isFinanceLoaded) {
      void bootstrapFinance().then(() => {
        // Jalankan pengecekan snapshot internal otomatis saat aplikasi aktif (PRD 5.7)
        void backupService.runAutoSnapshotIfNeeded().catch(() => {});
      });
    }
  }, [isUnlocked, isFinanceLoaded, bootstrapFinance]);

  if (!isSecurityInitialized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface text-xs text-ink-muted">
        Memuat keamanan lokal...
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      {isUnlocked ? children : <PinLockScreen />}
    </MotionConfig>
  );
}
