import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/utils/cn';

export interface StackingCardsProps {
  children: ReactNode;
  className?: string;
}

export function StackingCards({ children, className }: StackingCardsProps) {
  return <div className={cn('relative flex flex-col gap-5', className)}>{children}</div>;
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
  children,
  className,
}: StackingCardItemProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 14, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'glass-card relative rounded-2xl transition-all duration-200 hover:-translate-y-0.5',
        className,
      )}
    >
      {children}
    </motion.div>
  );
}
