import { useEffect, useRef } from 'react';
import { backupService } from '@/services';
import { useSecurityStore } from '@/stores/useSecurityStore';

export function useAutoLock() {
  const hasPin = useSecurityStore((s) => s.hasPin);
  const isUnlocked = useSecurityStore((s) => s.isUnlocked);
  const autoLock = useSecurityStore((s) => s.autoLock);
  const lockSession = useSecurityStore((s) => s.lockSession);

  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!hasPin || !isUnlocked) return;

    const resetTimer = () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      if (autoLock.inactivityMinutes > 0) {
        timerRef.current = window.setTimeout(() => {
          lockSession();
        }, autoLock.inactivityMinutes * 60_000);
      }
    };

    const events: Array<keyof WindowEventMap> = ['pointerdown', 'keydown', 'touchstart'];
    events.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }));
    resetTimer();

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        if (autoLock.lockOnBackground) {
          lockSession();
        }
      } else if (document.visibilityState === 'visible') {
        // Periksa auto-snapshot saat aplikasi kembali aktif (PRD 5.7)
        void backupService.runAutoSnapshotIfNeeded().catch(() => {});
        resetTimer();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [hasPin, isUnlocked, autoLock, lockSession]);
}
