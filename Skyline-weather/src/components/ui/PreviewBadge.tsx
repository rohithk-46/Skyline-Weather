import { FlaskConical } from 'lucide-react'
import { GlassBadge } from './GlassBadge'

interface PreviewBadgeProps {
  compact?: boolean
}

export function PreviewBadge({ compact = false }: PreviewBadgeProps) {
  return (
    <GlassBadge
      tone="warning"
      title="Temporary preview data for the prototype UI. Live Open-Meteo data arrives in Milestone 3."
    >
      <FlaskConical className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{compact ? 'Preview' : 'Preview Data · Milestone 2'}</span>
    </GlassBadge>
  )
}
