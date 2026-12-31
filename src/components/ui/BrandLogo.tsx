import { useId } from 'react';
import { cn } from '@/utils/cn';

export interface BrandLogoProps {
  /** 'mark' = logo MF saja, 'shortcut' = kotak navy rounded seperti ikon aplikasi */
  variant?: 'mark' | 'shortcut';
  className?: string;
}

export function BrandLogo({ variant = 'mark', className }: BrandLogoProps) {
  const uid = useId().replace(/:/g, '');
  const bgId = `mf-bg-${uid}`;
  const greenId = `mf-green-${uid}`;
  const blueId = `mf-blue-${uid}`;
  const redId = `mf-red-${uid}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 128 128"
      fill="none"
      className={cn('shrink-0', className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgId} x1="12" y1="8" x2="116" y2="122" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="48%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#090E1A" />
        </linearGradient>
        <linearGradient id={greenId} x1="20" y1="102" x2="104" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#059669" />
          <stop offset="55%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#34D399" />
        </linearGradient>
        <linearGradient id={blueId} x1="42" y1="92" x2="108" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1D4ED8" />
          <stop offset="55%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#60A5FA" />
        </linearGradient>
        <linearGradient id={redId} x1="72" y1="104" x2="100" y2="74" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#DC2626" />
          <stop offset="55%" stopColor="#EF4444" />
          <stop offset="100%" stopColor="#F87171" />
        </linearGradient>
      </defs>

      {variant === 'shortcut' && (
        <>
          <rect width="128" height="128" rx="28" fill={`url(#${bgId})`} />
          <rect
            x="1.5"
            y="1.5"
            width="125"
            height="125"
            rx="26.5"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="2"
          />
        </>
      )}

      {/* Lower Red F stem & middle bar (#EF4444) */}
      <path
        d="M78 100V80.5C78 78.5 79.5 77 81.5 77H96.5"
        stroke={`url(#${redId})`}
        strokeWidth="11.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Emerald M + upward growth arrow (#10B981) */}
      <path
        d="M27 98V47C27 38.5 37 35 42.5 41.5L56 57.5"
        stroke={`url(#${greenId})`}
        strokeWidth="12"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M46 77L86 37"
        stroke={`url(#${greenId})`}
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path
        d="M73 26L100 23L95 50Z"
        fill={`url(#${greenId})`}
        stroke={`url(#${greenId})`}
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* Royal Blue sweeping ribbon forming valley + top bar of F (#3B82F6) */}
      <path
        d="M45 78C43 85.5 52 91 58.5 85L80.5 63.5C83 61 86.2 59.5 89.8 59.5H101.5"
        stroke={`url(#${blueId})`}
        strokeWidth="12"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
