import { useEffect, useRef } from 'react';
import { useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { cn } from '@/utils/cn';
import { formatIDR } from '@/utils/format';

export interface NumberTickerProps {
  value: number;
  format?: (value: number) => string;
  className?: string;
  /** Jika true, nominal langsung disembunyikan tanpa animasi angka */
  masked?: boolean;
  maskText?: string;
}

export function NumberTicker({
  value,
  format = formatIDR,
  className,
  masked = false,
  maskText = 'Rp •••••••',
}: NumberTickerProps) {
  const prefersReducedMotion = useReducedMotion();
  const spanRef = useRef<HTMLSpanElement>(null);
  const motionValue = useMotionValue(value);
  const springValue = useSpring(motionValue, {
    stiffness: 180,
    damping: 28,
    mass: 0.7,
  });

  useEffect(() => {
    if (prefersReducedMotion) {
      motionValue.jump(value);
      if (spanRef.current && !masked) {
        spanRef.current.textContent = format(value);
      }
      return;
    }
    motionValue.set(value);
  }, [value, motionValue, prefersReducedMotion, format, masked]);

  useEffect(() => {
    if (masked) return;
    const unsubscribe = springValue.on('change', (latest) => {
      if (spanRef.current) {
        spanRef.current.textContent = format(Math.round(latest));
      }
    });
    return unsubscribe;
  }, [springValue, format, masked]);

  if (masked) {
    return (
      <span className={cn('tabular-nums tracking-tight', className)} aria-label="Nominal disembunyikan">
        {maskText}
      </span>
    );
  }

  return (
    <span ref={spanRef} className={cn('tabular-nums tracking-tight', className)}>
      {format(value)}
    </span>
  );
}
