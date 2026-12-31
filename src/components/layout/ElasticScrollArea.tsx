import { useEffect, useRef, type ReactNode } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';

export interface ElasticScrollAreaProps {
  children: ReactNode;
  className?: string;
}

/**
 * Area scroll dengan efek pantulan (elastic bounce) yang halus di batas atas & bawah,
 * tanpa menggeser navbar maupun sidebar.
 */
export function ElasticScrollArea({ children, className }: ElasticScrollAreaProps) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLElement>(null);
  const resetTimerRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  const rawY = useMotionValue(0);
  const springY = useSpring(rawY, {
    stiffness: 340,
    damping: 26,
    mass: 0.55,
  });

  useEffect(() => {
    const el = containerRef.current;
    if (!el || prefersReducedMotion) return;

    const MAX_BOUNCE = 14; // Pantulan halus, tidak berlebihan

    const scheduleReset = () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
      resetTimerRef.current = window.setTimeout(() => {
        rawY.set(0);
      }, 110);
    };

    const handleWheel = (e: WheelEvent) => {
      const atTop = el.scrollTop <= 0;
      const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1;

      if (atTop && e.deltaY < 0) {
        const next = Math.min(MAX_BOUNCE, rawY.get() + Math.min(Math.abs(e.deltaY) * 0.12, 6));
        rawY.set(next);
        scheduleReset();
      } else if (atBottom && e.deltaY > 0) {
        const next = Math.max(-MAX_BOUNCE, rawY.get() - Math.min(Math.abs(e.deltaY) * 0.12, 6));
        rawY.set(next);
        scheduleReset();
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (touchStartYRef.current === null) return;
      const currentY = e.touches[0]?.clientY ?? touchStartYRef.current;
      const delta = currentY - touchStartYRef.current;
      const atTop = el.scrollTop <= 0;
      const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1;

      if (atTop && delta > 0) {
        rawY.set(Math.min(MAX_BOUNCE, delta * 0.14));
      } else if (atBottom && delta < 0) {
        rawY.set(Math.max(-MAX_BOUNCE, delta * 0.14));
      }
    };

    const handleTouchEnd = () => {
      touchStartYRef.current = null;
      rawY.set(0);
    };

    el.addEventListener('wheel', handleWheel, { passive: true });
    el.addEventListener('touchstart', handleTouchStart, { passive: true });
    el.addEventListener('touchmove', handleTouchMove, { passive: true });
    el.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      if (resetTimerRef.current !== null) window.clearTimeout(resetTimerRef.current);
      el.removeEventListener('wheel', handleWheel);
      el.removeEventListener('touchstart', handleTouchStart);
      el.removeEventListener('touchmove', handleTouchMove);
      el.removeEventListener('touchend', handleTouchEnd);
    };
  }, [rawY, prefersReducedMotion]);

  return (
    <main ref={containerRef} className={className}>
      <motion.div style={{ y: prefersReducedMotion ? 0 : springY }}>
        {children}
      </motion.div>
    </main>
  );
}
