import { Wind } from 'lucide-react'
import type { AirQualitySummary } from '../../types/weather'
import { GlassBadge } from '../ui/GlassBadge'
import { GlassPanel } from '../ui/GlassPanel'

interface AirQualityCardProps {
  airQuality: AirQualitySummary
}

export function AirQualityCard({ airQuality }: AirQualityCardProps) {
  const markerPct = Math.min((airQuality.aqi / 200) * 100, 100)
  const badgeTone =
    airQuality.category === 'Good'
      ? 'success'
      : airQuality.category === 'Moderate'
        ? 'warning'
        : 'danger'

  return (
    <GlassPanel variant="default" padding="md" className="flex flex-col justify-between">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-secondary)]">
          <Wind className="h-3.5 w-3.5 text-[var(--accent-good)]" aria-hidden="true" />
          Air Quality
        </span>
        <GlassBadge tone={badgeTone}>{airQuality.category}</GlassBadge>
      </div>

      <div className="mt-4">
        <div className="flex items-baseline gap-2">
          <span className="text-4xl font-light tracking-tight text-[var(--text-primary)] tabular-nums">
            {airQuality.aqi}
          </span>
          <span className="text-xs text-[var(--text-tertiary)]">US AQI</span>
        </div>

        <div className="mt-3 h-2 w-full rounded-full bg-gradient-to-r from-emerald-400 via-amber-300 to-rose-400">
          <div className="relative h-full w-full">
            <span
              className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)]"
              style={{ left: `${markerPct}%` }}
            />
          </div>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
          {airQuality.description}
        </p>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[var(--hairline)] pt-3 text-center">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-[var(--text-tertiary)]">PM2.5</p>
          <p className="mt-0.5 text-xs font-semibold text-[var(--text-primary)] tabular-nums">
            {airQuality.pm25}
          </p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wider text-[var(--text-tertiary)]">PM10</p>
          <p className="mt-0.5 text-xs font-semibold text-[var(--text-primary)] tabular-nums">
            {airQuality.pm10}
          </p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wider text-[var(--text-tertiary)]">O₃</p>
          <p className="mt-0.5 text-xs font-semibold text-[var(--text-primary)] tabular-nums">
            {airQuality.ozone}
          </p>
        </div>
      </div>
    </GlassPanel>
  )
}
