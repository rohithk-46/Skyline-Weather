import { motion } from 'framer-motion'
import { ArrowDown, ArrowUp, MapPin, Sparkles } from 'lucide-react'
import type { CityWeatherPreview, TemperatureUnit } from '../../types/weather'
import { formatTemp } from '../../utils/format'
import { WeatherIcon } from '../ui/WeatherIcon'

interface CurrentHeroProps {
  weather: CityWeatherPreview
  unit: TemperatureUnit
}

export function CurrentHero({ weather, unit }: CurrentHeroProps) {
  return (
    <motion.section
      key={weather.id}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="relative px-1 pt-2 pb-1"
      aria-label={`Current weather in ${weather.city}`}
    >
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        {/* Left: Location + Temperature hero */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2 text-sm text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text-primary)]">
              <MapPin className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
              {weather.city}
            </span>
            <span className="opacity-45">•</span>
            <span>{weather.region}, {weather.country}</span>
            <span className="opacity-45">•</span>
            <span className="tabular-nums">{weather.localTime} local</span>
          </div>

          <div className="flex items-start gap-5">
            <h1 className="text-[76px] font-light leading-none tracking-[-0.05em] text-[var(--text-primary)] tabular-nums sm:text-[92px] md:text-[104px]">
              {formatTemp(weather.tempC, unit)}
            </h1>

            <div className="pt-3 sm:pt-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/20 bg-white/12 backdrop-blur-md">
                  <WeatherIcon atmosphere={weather.atmosphere} className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-lg font-medium tracking-tight text-[var(--text-primary)]">
                    {weather.conditionLabel}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] tabular-nums">
                    Feels like {formatTemp(weather.metrics.feelsLikeC, unit)}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-3 text-xs font-medium text-[var(--text-secondary)] tabular-nums">
                <span className="inline-flex items-center gap-1">
                  <ArrowUp className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                  H {formatTemp(weather.highC, unit)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <ArrowDown className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
                  L {formatTemp(weather.lowC, unit)}
                </span>
              </div>
            </div>
          </div>

          <p className="max-w-xl text-sm leading-relaxed text-[var(--text-secondary)]">
            {weather.conditionSummary}
          </p>
        </div>

        {/* Right: Subtle advisory or calm quick pill */}
        {weather.advisory ? (
          <div className="liquid-glass-subtle flex max-w-sm items-start gap-2.5 rounded-2xl px-4 py-3 text-xs leading-relaxed text-[var(--text-primary)]">
            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
            <span>{weather.advisory}</span>
          </div>
        ) : (
          <div className="liquid-glass-subtle flex items-center gap-3 rounded-2xl px-4 py-3 text-xs text-[var(--text-secondary)]">
            <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.7)]" />
            <span>
              Air quality is <strong className="font-medium text-[var(--text-primary)]">{weather.airQuality.category}</strong> ({weather.airQuality.aqi} AQI)
            </span>
          </div>
        )}
      </div>
    </motion.section>
  )
}
