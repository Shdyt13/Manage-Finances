import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { cn } from '@/utils/cn';

const CHARSETS = {
  numeric: '0123456789•',
  alphanumeric: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',
} as const;

export interface TextScrambleProps {
  text: string;
  charset?: keyof typeof CHARSETS;
  durationMs?: number;
  className?: string;
}

export function TextScramble({
  text,
  charset = 'numeric',
  durationMs = 260,
  className,
}: TextScrambleProps) {
  const prefersReducedMotion = useReducedMotion();
  const [display, setDisplay] = useState(text);
  const prevTextRef = useRef(text);

  useEffect(() => {
    if (prefersReducedMotion || prevTextRef.current === text) {
      setDisplay(text);
      prevTextRef.current = text;
      return;
    }

    prevTextRef.current = text;
    const chars = CHARSETS[charset];
    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      const revealedCount = Math.floor(progress * text.length);

      let next = '';
      for (let i = 0; i < text.length; i += 1) {
        const targetChar = text[i];
        if (targetChar === ' ' || targetChar === '.' || targetChar === ',') {
          next += targetChar;
        } else if (i < revealedCount) {
          next += targetChar;
        } else {
          next += chars[Math.floor(Math.random() * chars.length)];
        }
      }

      setDisplay(next);

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        setDisplay(text);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [text, charset, durationMs, prefersReducedMotion]);

  return <span className={cn('tabular-nums', className)}>{display}</span>;
}
