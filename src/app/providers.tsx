import type { ReactNode } from 'react';
import { MotionConfig } from 'framer-motion';
import { useThemeSync } from '@/hooks';

export function AppProviders({ children }: { children: ReactNode }) {
  useThemeSync();

  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
