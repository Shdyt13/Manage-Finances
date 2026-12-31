import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils/cn';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue/40 disabled:pointer-events-none disabled:opacity-50 cursor-pointer active:scale-[0.98]',
  {
    variants: {
      variant: {
        primary:
          'bg-accent text-accent-ink shadow-[0_6px_18px_-6px_rgba(59,130,246,0.55)] hover:brightness-110',
        secondary:
          'glass-subtle text-ink hover:border-line-strong',
        ghost:
          'text-ink-muted hover:bg-brand-blue-soft/60 hover:text-ink',
        outline:
          'glass-card text-ink hover:border-brand-blue/40',
        income:
          'bg-income text-white shadow-[0_6px_18px_-6px_rgba(16,185,129,0.55)] hover:brightness-110',
        expense:
          'bg-expense text-white shadow-[0_6px_18px_-6px_rgba(239,68,68,0.5)] hover:brightness-110',
      },
      size: {
        sm: 'h-9 px-3 text-xs',
        md: 'h-10 px-4',
        lg: 'h-11 px-5 text-sm',
        icon: 'h-9 w-9',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  ),
);

Button.displayName = 'Button';
