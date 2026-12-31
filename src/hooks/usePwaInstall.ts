import { useEffect } from 'react';
import {
  usePwaInstallStore,
  type BeforeInstallPromptEvent,
  type DevicePlatform,
} from '@/stores/usePwaInstallStore';

export type { DevicePlatform };

/**
 * Pasang listener global satu kali di root AppProviders agar event `beforeinstallprompt`
 * tidak pernah terlewat sebelum pengguna membuka halaman lain.
 */
export function usePwaInstallListener() {
  const setDeferredPrompt = usePwaInstallStore((s) => s.setDeferredPrompt);
  const setInstalled = usePwaInstallStore((s) => s.setInstalled);

  useEffect(() => {
    const handleBeforeInstall = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setInstalled(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [setDeferredPrompt, setInstalled]);
}

export function usePwaInstall() {
  const deferredPrompt = usePwaInstallStore((s) => s.deferredPrompt);
  const isInstalled = usePwaInstallStore((s) => s.isInstalled);
  const platform = usePwaInstallStore((s) => s.platform);
  const promptInstall = usePwaInstallStore((s) => s.promptInstall);

  return {
    canPromptInstall: deferredPrompt !== null && !isInstalled,
    isInstalled,
    platform,
    promptInstall,
  };
}
