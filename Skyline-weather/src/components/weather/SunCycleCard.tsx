import { Sunrise, Sunset } from 'lucide-react'
import type { SunCycleInfo } from '../../types/weather'
import { GlassPanel } from '../ui/GlassPanel'

interface SunCycleCardProps {
  sunCycle: SunCycleInfo
}

export function SunCycleCard({ sunCycle }: SunCycleCardProps) {
  const clamped = Math.max(0, Math.min(1, sunCycle.progress))
  const angleRad = Math.PI * (1 - clamped)
  const cx = 120 + 92 * Math.cos(angleRad)
  const cy = 96 - 68 * Math.sin(angleRad)

  return (
    <GlassPanel variant="default" padding="md" className="flex flex-col justify-between">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-secondary)]">
          <Sunrise className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
          Sun Cycle
        </span>
        <span className="text-[11px] text-[var(--text-tertiary)] tabular-nums">
          {sunCycle.daylightDuration}
        </span>
      </div>

      <div className="my-2 flex justify-center">
        <svg
          viewBox="0 0 240 112"
          className="h-28 w-full max-w-[260px]"
          role="img"
          aria-label={`Daylight arc from sunrise at ${sunCycle.sunrise} to sunset at ${sunCycle.sunset}`}
        >
          {/* Horizon baseline */}
          <line
            x1="16"
            y1="96"
            x2="224"
            y2="96"
            stroke="currentColor"
            strokeOpacity="0.18"
            strokeDasharray="4 4"
          />
          {/* Full arc track */}
          <path
            d="M 28 96 A 92 68 0 0 1 212 96"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.18"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {/* Progress glow arc */}
          <path
            d="M 28 96 A 92 68 0 0 1 212 96"
            fill="none"
            stroke="#fbbf24"
            strokeOpacity="0.85"
            strokeWidth="2.5"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={`${clamped} 1`}
          />
          {/* Sun marker */}
          {clamped > 0 && clamped < 1 && (
            <>
              <circle cx={cx} cy={cy} r="10" fill="rgba(251,191,36,0.28)" />
              <circle cx={cx} cy={cy} r="4.5" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2" />
            </>
          )}
        </svg>
      </div>

      <div className="flex items-center justify-between text-xs tabular-nums">
        <div className="flex items-center gap-2">
          <Sunrise className="h-4 w-4 text-amber-300" aria-hidden="true" />
          <div>
            <p className="text-[11px] text-[var(--text-tertiary)]">Sunrise</p>
            <p className="font-semibold text-[var(--text-primary)]">{sunCycle.sunrise}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-right">
          <div>
            <p className="text-[11px] text-[var(--text-tertiary)]">Sunset</p>
            <p className="font-semibold text-[var(--text-primary)]">{sunCycle.sunset}</p>
          </div>
          <Sunset className="h-4 w-4 text-orange-300" aria-hidden="true" />
        </div>
      </div>
    </GlassPanel>
  )
}
