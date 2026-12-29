import type { ReactNode } from 'react'

type GlassVariant = 'default' | 'elevated' | 'subtle'

interface GlassPanelProps {
  children: ReactNode
  className?: string
  variant?: GlassVariant
  sheen?: boolean
  padding?: 'none' | 'sm' | 'md' | 'lg'
}

const VARIANT_CLASSES: Record<GlassVariant, string> = {
  default: 'liquid-glass',
  elevated: 'liquid-glass-elevated',
  subtle: 'liquid-glass-subtle',
}

const PADDING_CLASSES: Record<NonNullable<GlassPanelProps['padding']>, string> = {
  none: '',
  sm: 'p-4',
  md: 'p-5 md:p-6',
  lg: 'p-6 md:p-8',
}

export function GlassPanel({
  children,
  className = '',
  variant = 'default',
  sheen = true,
  padding = 'md',
}: GlassPanelProps) {
  return (
    <div
      className={`rounded-[26px] transition-colors duration-300 ${VARIANT_CLASSES[variant]} ${PADDING_CLASSES[padding]} ${sheen ? 'liquid-glass-sheen' : ''} ${className}`}
    >
      {children}
    </div>
  )
}
