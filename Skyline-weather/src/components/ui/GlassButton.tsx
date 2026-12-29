import type { ButtonHTMLAttributes, ReactNode } from 'react'

type ButtonVariant = 'primary' | 'secondary' | 'ghost'
type ButtonSize = 'sm' | 'md' | 'lg'

interface GlassButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
  variant?: ButtonVariant
  size?: ButtonSize
  pill?: boolean
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'border border-[var(--glass-border-strong)] bg-[var(--glass-active-pill)] text-[var(--text-primary)] shadow-[inset_0_1px_0_var(--glass-highlight),0_8px_20px_-10px_rgba(3,10,24,0.45)] hover:bg-[var(--glass-bg-elevated)]',
  secondary:
    'border border-[var(--glass-border-subtle)] bg-[var(--glass-bg-subtle)] text-[var(--text-primary)] hover:border-[var(--glass-border)] hover:bg-[var(--glass-bg-hover)]',
  ghost:
    'border border-transparent bg-transparent text-[var(--text-secondary)] hover:bg-[var(--glass-bg-subtle)] hover:text-[var(--text-primary)]',
}

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs gap-1.5',
  md: 'px-4 py-2 text-xs font-medium gap-2 sm:text-sm',
  lg: 'px-5 py-2.5 text-sm font-medium gap-2.5',
}

export function GlassButton({
  children,
  variant = 'secondary',
  size = 'md',
  pill = false,
  type = 'button',
  className = '',
  ...props
}: GlassButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex cursor-pointer items-center justify-center font-medium backdrop-blur-md transition-all duration-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${pill ? 'rounded-full' : 'rounded-xl'} ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
