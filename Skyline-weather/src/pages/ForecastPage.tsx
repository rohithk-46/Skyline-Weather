import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  CalendarDays,
  ChevronDown,
  CloudRain,
  Droplets,
  Sun,
  Sunrise,
  Sunset,
  Thermometer,
  Wind,
} from 'lucide-react'
import { GlassBadge } from '../components/ui/GlassBadge'
import { GlassPanel } from '../components/ui/GlassPanel'
import { SegmentedControl } from '../components/ui/SegmentedControl'
import { WeatherDashboardSkeleton } from '../components/ui/Skeleton'
import { StateBanner } from '../components/ui/StateBanner'
import { WeatherIcon } from '../components/ui/WeatherIcon'
import type {
  AppearanceMode,
  CityWeatherPreview,
  TemperatureUnit,
} from '../types/weather'
import { convertTemp, formatTemp, formatWind } from '../utils/format'

type ChartMode = 'temperature' | 'precipitation' | 'wind'

interface ForecastPageProps {
  weather: CityWeatherPreview | null
  loading: boolean
  error: string | null
  onRefresh: () => void
  unit: TemperatureUnit
  appearance: AppearanceMode
}

interface TooltipPayloadItem {
  name?: string
  value?: number
  payload?: {
    time: string
    tempDisplay: number
    precipitationChance: number
    windDisplay: number
    humidity: number
  }
}

function ForecastTooltip({
  active,
  payload,
  mode,
  unit,
}: {
  active?: boolean
  payload?: TooltipPayloadItem[]
  mode: ChartMode
  unit: TemperatureUnit
}) {
  if (!active || !payload || !payload[0]?.payload) return null
  const point = payload[0].payload
  const windUnit = unit === 'F' ? 'mph' : 'km/h'

  return (
    <div className="liquid-glass-elevated rounded-2xl px-3.5 py-2.5 text-xs">
      <p className="font-semibold text-[var(--text-primary)]">{point.time}</p>
      <div className="mt-1 space-y-0.5 tabular-nums text-[var(--text-secondary)]">
        {mode === 'temperature' && (
          <p>
            Temp:{' '}
            <strong className="text-[var(--text-primary)]">
              {point.tempDisplay}°{unit}
            </strong>
          </p>
        )}
        {mode === 'precipitation' && (
          <p>
            Chance:{' '}
            <strong className="text-[var(--text-primary)]">
              {point.precipitationChance}%
            </strong>
          </p>
        )}
        {mode === 'wind' && (
          <p>
            Wind:{' '}
            <strong className="text-[var(--text-primary)]">
              {point.windDisplay} {windUnit}
            </strong>
          </p>
        )}
        <p>Humidity: {point.humidity}%</p>
      </div>
    </div>
  )
}

export function ForecastPage({
  weather,
  loading,
  error,
  onRefresh,
  unit,
  appearance,
}: ForecastPageProps) {
  const [chartMode, setChartMode] = useState<ChartMode>('temperature')
  const [expandedDayIndex, setExpandedDayIndex] = useState<number | null>(0)

  const axisColor =
    appearance === 'light' ? 'rgba(15, 23, 42, 0.56)' : 'rgba(255, 255, 255, 0.58)'
  const gridColor =
    appearance === 'light' ? 'rgba(15, 23, 42, 0.08)' : 'rgba(255, 255, 255, 0.08)'

  if (loading && !weather) {
    return <WeatherDashboardSkeleton />
  }

  if (error && !weather) {
    return (
      <StateBanner
        tone="error"
        title="Unable to load forecast"
        description={error}
        actionLabel="Try again"
        onAction={onRefresh}
      />
    )
  }

  if (!weather) return null

  const chartData = weather.hourly.map((h) => ({
    time: h.time,
    tempDisplay: convertTemp(h.tempC, unit),
    precipitationChance: h.precipitationChance,
    windDisplay:
      unit === 'F'
        ? Math.round((h.windSpeedKmh ?? 0) * 0.621371)
        : Math.round(h.windSpeedKmh ?? 0),
    humidity: h.humidity ?? 0,
  }))

  const minTemp = Math.min(...weather.daily.map((d) => d.lowC))
  const maxTemp = Math.max(...weather.daily.map((d) => d.highC))
  const span = Math.max(maxTemp - minTemp, 1)

  return (
    <div className="space-y-5 md:space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-light tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Extended Forecast
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            {weather.city}, {weather.region} · 24-hour curve &amp; 7-day breakdown
          </p>
        </div>
        <GlassBadge tone="success">Live · Open-Meteo</GlassBadge>
      </div>

      {/* 24-Hour Interactive Chart */}
      <GlassPanel variant="default" padding="md" className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-secondary)]">
            24-Hour Trend
          </div>

          <SegmentedControl<ChartMode>
            layoutId="forecast-chart-mode"
            ariaLabel="Select chart metric"
            value={chartMode}
            onChange={setChartMode}
            options={[
              {
                value: 'temperature',
                label: 'Temp',
                icon: <Thermometer className="h-3.5 w-3.5" aria-hidden="true" />,
              },
              {
                value: 'precipitation',
                label: 'Rain %',
                icon: <CloudRain className="h-3.5 w-3.5" aria-hidden="true" />,
              },
              {
                value: 'wind',
                label: 'Wind',
                icon: <Wind className="h-3.5 w-3.5" aria-hidden="true" />,
              },
            ]}
          />
        </div>

        <div className="h-[260px] w-full sm:h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            {chartMode === 'precipitation' ? (
              <BarChart
                data={chartData}
                margin={{ top: 10, right: 12, left: -18, bottom: 0 }}
              >
                <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="time"
                  tick={{ fill: axisColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  interval={2}
                />
                <YAxis
                  tick={{ fill: axisColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  domain={[0, 100]}
                  tickFormatter={(v: number) => `${v}%`}
                />
                <Tooltip
                  content={<ForecastTooltip mode={chartMode} unit={unit} />}
                  cursor={{ fill: gridColor }}
                />
                <Bar
                  dataKey="precipitationChance"
                  fill={appearance === 'light' ? '#0284c7' : '#38bdf8'}
                  fillOpacity={0.78}
                  radius={[8, 8, 2, 2]}
                />
              </BarChart>
            ) : (
              <AreaChart
                data={chartData}
                margin={{ top: 10, right: 12, left: -18, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="skylineTempGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor={chartMode === 'wind' ? '#38bdf8' : '#f59e0b'}
                      stopOpacity={0.48}
                    />
                    <stop
                      offset="95%"
                      stopColor={chartMode === 'wind' ? '#38bdf8' : '#f59e0b'}
                      stopOpacity={0.02}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="time"
                  tick={{ fill: axisColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  interval={2}
                />
                <YAxis
                  tick={{ fill: axisColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) =>
                    chartMode === 'wind' ? `${v}` : `${v}°`
                  }
                />
                <Tooltip content={<ForecastTooltip mode={chartMode} unit={unit} />} />
                <Area
                  type="monotone"
                  dataKey={chartMode === 'wind' ? 'windDisplay' : 'tempDisplay'}
                  stroke={chartMode === 'wind' ? '#38bdf8' : '#fbbf24'}
                  strokeWidth={2.5}
                  fill="url(#skylineTempGrad)"
                  dot={false}
                  activeDot={{ r: 5, strokeWidth: 2, stroke: '#ffffff' }}
                />
              </AreaChart>
            )}
          </ResponsiveContainer>
        </div>
      </GlassPanel>

      {/* Expandable 7-Day Breakdown */}
      <GlassPanel variant="default" padding="md">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-secondary)]">
            <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
            <span>7-Day Detailed Outlook</span>
          </div>
          <span className="text-[11px] text-[var(--text-tertiary)]">
            Click a day to expand
          </span>
        </div>

        <ul className="divide-y divide-[var(--hairline)]">
          {weather.daily.map((day, idx) => {
            const isOpen = expandedDayIndex === idx
            const leftPct = ((day.lowC - minTemp) / span) * 100
            const widthPct = Math.max(((day.highC - day.lowC) / span) * 100, 12)

            return (
              <li key={day.date + day.day} className="py-1.5">
                <button
                  type="button"
                  onClick={() => setExpandedDayIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="grid w-full cursor-pointer grid-cols-[72px_32px_54px_1fr_76px_22px] items-center gap-2 rounded-2xl px-2 py-2.5 text-left transition hover:bg-[var(--glass-bg-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] sm:gap-3"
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
                    <p className="text-[10px] text-[var(--text-tertiary)]">{day.date}</p>
                  </div>

                  <WeatherIcon atmosphere={day.atmosphere} className="h-5 w-5" />

                  <span className="inline-flex items-center gap-1 text-xs text-[var(--accent-precip)] tabular-nums">
                    <Droplets className="h-3 w-3" aria-hidden="true" />
                    {day.precipitationChance}%
                  </span>

                  <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/12 light:bg-slate-900/10">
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

                  <ChevronDown
                    className={`h-4 w-4 text-[var(--text-tertiary)] transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="grid grid-cols-2 gap-3 px-3 pt-2 pb-3 sm:grid-cols-4">
                        <div className="rounded-2xl border border-[var(--glass-border-subtle)] bg-[var(--glass-bg-subtle)] p-3">
                          <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-[var(--text-tertiary)]">
                            <Sun className="h-3 w-3 text-[var(--accent-warm)]" aria-hidden="true" />
                            Max UV
                          </p>
                          <p className="mt-1 text-sm font-semibold text-[var(--text-primary)] tabular-nums">
                            {day.uvIndexMax ?? '--'}
                          </p>
                        </div>

                        <div className="rounded-2xl border border-[var(--glass-border-subtle)] bg-[var(--glass-bg-subtle)] p-3">
                          <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-[var(--text-tertiary)]">
                            <Wind className="h-3 w-3 text-[var(--accent-precip)]" aria-hidden="true" />
                            Max Wind
                          </p>
                          <p className="mt-1 text-sm font-semibold text-[var(--text-primary)] tabular-nums">
                            {formatWind(day.windSpeedMaxKmh ?? 0, unit)}
                          </p>
                        </div>

                        <div className="rounded-2xl border border-[var(--glass-border-subtle)] bg-[var(--glass-bg-subtle)] p-3">
                          <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-[var(--text-tertiary)]">
                            <CloudRain className="h-3 w-3 text-[var(--accent-precip)]" aria-hidden="true" />
                            Total Rain
                          </p>
                          <p className="mt-1 text-sm font-semibold text-[var(--text-primary)] tabular-nums">
                            {(day.precipitationSumMm ?? 0).toFixed(1)} mm
                          </p>
                        </div>

                        <div className="rounded-2xl border border-[var(--glass-border-subtle)] bg-[var(--glass-bg-subtle)] p-3">
                          <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-[var(--text-tertiary)]">
                            <Sunrise className="h-3 w-3 text-[var(--accent-warm)]" aria-hidden="true" />
                            Daylight
                          </p>
                          <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)] tabular-nums">
                            <span>{day.sunrise ?? '--:--'}</span>
                            <Sunset className="h-3 w-3 opacity-60" aria-hidden="true" />
                            <span>{day.sunset ?? '--:--'}</span>
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            )
          })}
        </ul>
      </GlassPanel>
    </div>
  )
}
