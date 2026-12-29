import { AlertCircle, CloudOff, Info } from 'lucide-react'
import { GlassButton } from './GlassButton'
import { GlassPanel } from './GlassPanel'

interface StateBannerProps {
  tone?: 'info' | 'empty' | 'error'
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
}

export function StateBanner({
  tone = 'info',
  title,
  description,
  actionLabel,
  onAction,
}: StateBannerProps) {
  const Icon =
    tone === 'error' ? AlertCircle : tone === 'empty' ? CloudOff : Info

  const iconColor =
    tone === 'error'
      ? 'text-[var(--badge-danger-text)]'
      : tone === 'empty'
        ? 'text-[var(--text-secondary)]'
        : 'text-[var(--badge-info-text)]'

  return (
    <GlassPanel variant="subtle" padding="md" className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border border-[var(--glass-border-subtle)] bg-[var(--glass-bg-subtle)]">
          <Icon className={`h-4 w-4 ${iconColor}`} aria-hidden="true" />
        </span>
        <div>
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            {title}
          </h3>
          <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            {description}
          </p>
        </div>
      </div>

      {actionLabel && onAction && (
        <GlassButton variant="primary" size="sm" pill onClick={onAction}>
          {actionLabel}
        </GlassButton>
      )}
    </GlassPanel>
  )
}
