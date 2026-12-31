import { useEffect, type ReactNode } from 'react';
import { MotionConfig } from 'framer-motion';
import { useThemeSync } from '@/hooks';
import { useFinanceStore } from '@/stores/useFinanceStore';

export function AppProviders({ children }: { children: ReactNode }) {
  useThemeSync();

  const isLoaded = useFinanceStore((s) => s.isLoaded);
  const bootstrap = useFinanceStore((s) => s.bootstrap);

  useEffect(() => {
    if (!isLoaded) {
      void bootstrap();
    }
  }, [isLoaded, bootstrap]);

  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
