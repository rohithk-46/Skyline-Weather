import {
  CloudRain,
  Droplets,
  Eye,
  Gauge,
  Sun,
  Wind,
} from 'lucide-react'
import type { TemperatureUnit, WeatherMetrics } from '../../types/weather'
import { formatTemp, formatVisibility, formatWind } from '../../utils/format'
import { GlassPanel } from '../ui/GlassPanel'

interface MetricGridProps {
  metrics: WeatherMetrics
  unit: TemperatureUnit
}

export function MetricGrid({ metrics, unit }: MetricGridProps) {
  const uvPercent = Math.min((metrics.uvIndex / 11) * 100, 100)

  const cards = [
    {
      label: 'UV Index',
      icon: Sun,
      value: `${metrics.uvIndex}`,
      sub: metrics.uvLabel,
      detail: 'Peak solar exposure window near midday.',
      bar: uvPercent,
    },
    {
      label: 'Wind',
      icon: Wind,
      value: formatWind(metrics.windSpeedKmh, unit),
      sub: metrics.windDirection,
      detail: `Gusts up to ${formatWind(metrics.gustSpeedKmh, unit)}`,
    },
    {
      label: 'Humidity',
      icon: Droplets,
      value: `${metrics.humidity}%`,
      sub: 'Relative',
      detail: `Dew point ${formatTemp(metrics.dewPointC, unit)}`,
    },
    {
      label: 'Precipitation',
      icon: CloudRain,
      value: `${metrics.precipitationChance}%`,
      sub: 'Chance',
      detail: `${metrics.precipitationMm.toFixed(1)} mm expected`,
    },
    {
      label: 'Visibility',
      icon: Eye,
      value: formatVisibility(metrics.visibilityKm, unit),
      sub: metrics.visibilityKm >= 10 ? 'Clear' : 'Reduced',
      detail: 'Horizontal surface visibility range.',
    },
    {
      label: 'Pressure',
      icon: Gauge,
      value: `${metrics.pressureHpa}`,
      sub: 'hPa',
      detail:
        metrics.pressureTrend === 'rising'
          ? 'Trending upward · Stabilizing'
          : metrics.pressureTrend === 'falling'
            ? 'Trending lower · Unsettled'
            : 'Holding steady',
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {cards.map((card) => {
        const Icon = card.icon
        return (
          <GlassPanel
            key={card.label}
            variant="subtle"
            padding="md"
            className="flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-secondary)]">
                  <Icon className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
                  {card.label}
                </span>
                <span className="text-[11px] font-medium text-[var(--text-tertiary)]">
                  {card.sub}
                </span>
              </div>

              <p className="mt-3 text-3xl font-light tracking-tight text-[var(--text-primary)] tabular-nums">
                {card.value}
              </p>

              {typeof card.bar === 'number' && (
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-gradient-to-r from-emerald-300/70 via-amber-300/85 to-rose-400/85">
                  <div className="relative h-full w-full">
                    <span
                      className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white bg-white shadow-[0_0_8px_rgba(255,255,255,0.85)]"
                      style={{ left: `${card.bar}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
              {card.detail}
            </p>
          </GlassPanel>
        )
      })}
    </div>
  )
}
