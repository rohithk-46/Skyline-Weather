import { Clock, Droplets } from 'lucide-react'
import type { HourlyForecastItem, TemperatureUnit } from '../../types/weather'
import { formatTemp } from '../../utils/format'
import { GlassPanel } from '../ui/GlassPanel'
import { WeatherIcon } from '../ui/WeatherIcon'

interface HourlyStripProps {
  items: HourlyForecastItem[]
  unit: TemperatureUnit
}

export function HourlyStrip({ items, unit }: HourlyStripProps) {
  return (
    <GlassPanel variant="default" padding="md">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-secondary)]">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Hourly Outlook</span>
        </div>
        <span className="text-[11px] text-[var(--text-tertiary)]">
          Next {items.length} hours
        </span>
      </div>

      <div className="glass-scrollbar flex gap-2.5 overflow-x-auto pb-2">
        {items.map((item) => (
          <div
            key={item.time}
            className={`group flex min-w-[74px] flex-col items-center gap-2.5 rounded-2xl border px-3 py-3.5 transition-all duration-200 ${
              item.isNow
                ? 'border-white/35 bg-white/18 shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]'
                : 'border-white/10 bg-white/[0.04] hover:border-white/25 hover:bg-white/10'
            }`}
          >
            <span
              className={`text-xs font-medium tabular-nums ${
                item.isNow
                  ? 'text-[var(--text-primary)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              {item.time}
            </span>

            <WeatherIcon
              atmosphere={item.atmosphere}
              className="h-5 w-5 transition-transform duration-200 group-hover:scale-110"
            />

            <span className="text-sm font-semibold text-[var(--text-primary)] tabular-nums">
              {formatTemp(item.tempC, unit)}
            </span>

            <span className="inline-flex items-center gap-0.5 text-[10px] font-medium text-[var(--accent-precip)] tabular-nums">
              <Droplets className="h-2.5 w-2.5" aria-hidden="true" />
              {item.precipitationChance}%
            </span>
          </div>
        ))}
      </div>
    </GlassPanel>
  )
}
