import type { ReactNode } from 'react'

type BadgeTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger'

interface GlassBadgeProps {
  children: ReactNode
  tone?: BadgeTone
  className?: string
  title?: string
}

const TONE_STYLES: Record<BadgeTone, string> = {
  neutral:
    'border-[var(--glass-border-subtle)] bg-[var(--glass-bg-subtle)] text-[var(--text-secondary)]',
  info:
    'border-[var(--badge-info-border)] bg-[var(--badge-info-bg)] text-[var(--badge-info-text)]',
  success:
    'border-[var(--badge-good-border)] bg-[var(--badge-good-bg)] text-[var(--badge-good-text)]',
  warning:
    'border-[var(--badge-warn-border)] bg-[var(--badge-warn-bg)] text-[var(--badge-warn-text)]',
  danger:
    'border-[var(--badge-danger-border)] bg-[var(--badge-danger-bg)] text-[var(--badge-danger-text)]',
}

export function GlassBadge({
  children,
  tone = 'neutral',
  className = '',
  title,
}: GlassBadgeProps) {
  return (
    <span
      title={title}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium tracking-wide backdrop-blur-md transition-colors ${TONE_STYLES[tone]} ${className}`}
    >
      {children}
    </span>
  )
}
