import { CalendarDays, Droplets } from 'lucide-react'
import type { DailyForecastItem, TemperatureUnit } from '../../types/weather'
import { formatTemp } from '../../utils/format'
import { GlassPanel } from '../ui/GlassPanel'
import { WeatherIcon } from '../ui/WeatherIcon'

interface DailyForecastListProps {
  items: DailyForecastItem[]
  unit: TemperatureUnit
}

export function DailyForecastList({ items, unit }: DailyForecastListProps) {
  const minTemp = Math.min(...items.map((d) => d.lowC))
  const maxTemp = Math.max(...items.map((d) => d.highC))
  const span = Math.max(maxTemp - minTemp, 1)

  return (
    <GlassPanel variant="default" padding="md" className="h-full">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-secondary)]">
          <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
          <span>7-Day Forecast</span>
        </div>
        <span className="text-[11px] text-[var(--text-tertiary)]">Range</span>
      </div>

      <ul className="divide-y divide-[var(--hairline)]">
        {items.map((day, idx) => {
          const leftPct = ((day.lowC - minTemp) / span) * 100
          const widthPct = Math.max(((day.highC - day.lowC) / span) * 100, 12)

          return (
            <li
              key={day.day}
              className="grid grid-cols-[54px_30px_46px_1fr_72px] items-center gap-2 py-3 transition-colors first:pt-1 last:pb-1 hover:opacity-100 sm:grid-cols-[62px_32px_52px_1fr_80px] sm:gap-3"
            >
              <div>
                <p
                  className={`text-sm ${
                    idx === 0
                      ? 'font-semibold text-[var(--text-primary)]'
                      : 'font-medium text-[var(--text-secondary)]'
                  }`}
                >
                  {day.day}
                </p>
                <p className="text-[10px] text-[var(--text-tertiary)]">
                  {day.date}
                </p>
              </div>

              <WeatherIcon atmosphere={day.atmosphere} className="h-[18px] w-[18px]" />

              <span className="inline-flex items-center gap-1 text-xs text-[var(--accent-precip)] tabular-nums">
                <Droplets className="h-3 w-3" aria-hidden="true" />
                {day.precipitationChance}%
              </span>

              <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/12">
                <div
                  className="absolute inset-y-0 rounded-full bg-gradient-to-r from-sky-300 via-amber-200 to-amber-400"
                  style={{
                    left: `${leftPct}%`,
                    width: `${Math.min(widthPct, 100 - leftPct)}%`,
                  }}
                />
              </div>

              <div className="flex items-center justify-end gap-2 text-xs tabular-nums">
                <span className="text-[var(--text-tertiary)]">
                  {formatTemp(day.lowC, unit)}
                </span>
                <span className="font-semibold text-[var(--text-primary)]">
                  {formatTemp(day.highC, unit)}
                </span>
              </div>
            </li>
          )
        })}
      </ul>
    </GlassPanel>
  )
}
