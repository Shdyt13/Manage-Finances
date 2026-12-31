import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/utils/cn';

export interface StackingCardsProps {
  children: ReactNode;
  className?: string;
}

export function StackingCards({ children, className }: StackingCardsProps) {
  return <div className={cn('relative flex flex-col gap-4', className)}>{children}</div>;
}

export interface StackingCardItemProps {
  index: number;
  baseTopPx?: number;
  offsetStepPx?: number;
  children: ReactNode;
  className?: string;
}

export function StackingCardItem({
  index,
  baseTopPx = 76,
  offsetStepPx = 12,
  children,
  className,
}: StackingCardItemProps) {
  const prefersReducedMotion = useReducedMotion();
  const stickyTop = baseTopPx + index * offsetStepPx;

  return (
    <motion.div
      style={{
        top: `${stickyTop}px`,
        zIndex: index + 1,
      }}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: index * 0.04, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'sticky rounded-2xl border border-line bg-surface-elevated transition-colors',
        className,
      )}
    >
      {children}
    </motion.div>
  );
}
