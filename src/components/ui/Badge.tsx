import type { HTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils/cn';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium backdrop-blur-md',
  {
    variants: {
      variant: {
        neutral: 'bg-surface-subtle text-ink-muted border border-line',
        brand: 'bg-brand-blue-soft text-brand-blue border border-brand-blue/20',
        income: 'bg-income-soft text-income border border-income/20',
        expense: 'bg-expense-soft text-expense border border-expense/20',
      },
    },
    defaultVariants: {
      variant: 'neutral',
    },
  },
);

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
