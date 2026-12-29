import { useState } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { RefreshCw, ShieldCheck, Sun, Wind } from 'lucide-react'
import { GlassBadge } from '../components/ui/GlassBadge'
import { GlassButton } from '../components/ui/GlassButton'
import { GlassPanel } from '../components/ui/GlassPanel'
import { SegmentedControl } from '../components/ui/SegmentedControl'
import { WeatherDashboardSkeleton } from '../components/ui/Skeleton'
import { StateBanner } from '../components/ui/StateBanner'
import { useAirQuality } from '../hooks/useAirQuality'
import type { AppearanceMode, LocationPreset } from '../types/weather'
import { getAqiCategory, getUvLabel } from '../utils/weatherCodes'

type AirChartMode = 'aqi' | 'uv'

interface AirQualityPageProps {
  location: LocationPreset
  appearance: AppearanceMode
}

interface AirTooltipPayload {
  payload?: {
    time: string
    usAqi: number
    uvIndex: number
    pm25: number
    ozone: number
  }
}

function AirChartTooltip({
  active,
  payload,
  mode,
}: {
  active?: boolean
  payload?: AirTooltipPayload[]
  mode: AirChartMode
}) {
  if (!active || !payload?.[0]?.payload) return null
  const p = payload[0].payload
  return (
    <div className="liquid-glass-elevated rounded-2xl px-3.5 py-2.5 text-xs">
      <p className="font-semibold text-[var(--text-primary)]">{p.time}</p>
      <div className="mt-1 space-y-0.5 tabular-nums text-[var(--text-secondary)]">
        {mode === 'aqi' ? (
          <>
            <p>
              US AQI: <strong className="text-[var(--text-primary)]">{p.usAqi}</strong>
            </p>
            <p>PM2.5: {p.pm25} µg/m³</p>
            <p>O₃: {p.ozone} µg/m³</p>
          </>
        ) : (
          <p>
            UV Index: <strong className="text-[var(--text-primary)]">{p.uvIndex}</strong>
          </p>
        )}
      </div>
    </div>
  )
}

export function AirQualityPage({ location, appearance }: AirQualityPageProps) {
  const { data, loading, error, refresh } = useAirQuality(location)
  const [chartMode, setChartMode] = useState<AirChartMode>('aqi')

  const axisColor =
    appearance === 'light' ? 'rgba(15, 23, 42, 0.56)' : 'rgba(255, 255, 255, 0.58)'
  const gridColor =
    appearance === 'light' ? 'rgba(15, 23, 42, 0.08)' : 'rgba(255, 255, 255, 0.08)'

  if (loading && !data) {
    return <WeatherDashboardSkeleton />
  }

  if (error && !data) {
    return (
      <StateBanner
        tone="error"
        title="Could not load air quality data"
        description={error}
        actionLabel="Try again"
        onAction={refresh}
      />
    )
  }

  if (!data) return null

  const aqiMeta = getAqiCategory(data.usAqi)
  const badgeTone =
    aqiMeta.category === 'Good'
      ? 'success'
      : aqiMeta.category === 'Moderate'
        ? 'warning'
        : 'danger'

  const uvPeak = data.hourly.reduce(
    (best, cur) => (cur.uvIndex > best.uvIndex ? cur : best),
    data.hourly[0],
  )
  const uvGuidance =
    uvPeak.uvIndex >= 6
      ? `Peak UV (${uvPeak.uvIndex}) expected near ${uvPeak.time}. Use SPF 30+, sunglasses, and shade.`
      : uvPeak.uvIndex >= 3
        ? `Moderate UV (${uvPeak.uvIndex}) around ${uvPeak.time}. Light sun protection advised.`
        : 'UV levels remain low over the next 24 hours. Minimal protection required.'

  return (
    <div className="space-y-5 md:space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-light tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Air Quality &amp; UV
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            {location.city}, {location.region} · Live Open-Meteo Air Quality readings
          </p>
        </div>

        <GlassButton variant="secondary" size="sm" pill onClick={refresh}>
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Refresh</span>
        </GlassButton>
      </div>

      {/* Hero Summary Row */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <GlassPanel variant="elevated" padding="md" className="lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-secondary)]">
                <Wind className="h-3.5 w-3.5 text-[var(--accent-good)]" aria-hidden="true" />
                Current Index
              </span>
              <div className="mt-3 flex flex-wrap items-baseline gap-5">
                <div>
                  <span className="text-5xl font-light tracking-tight text-[var(--text-primary)] tabular-nums">
                    {data.usAqi}
                  </span>
                  <span className="ml-2 text-xs text-[var(--text-tertiary)]">US AQI</span>
                </div>
                <div className="border-l border-[var(--hairline)] pl-5">
                  <span className="text-3xl font-light tracking-tight text-[var(--text-primary)] tabular-nums">
                    {data.europeanAqi}
                  </span>
                  <span className="ml-2 text-xs text-[var(--text-tertiary)]">EU AQI</span>
                </div>
              </div>
            </div>

            <GlassBadge tone={badgeTone}>{aqiMeta.category}</GlassBadge>
          </div>

          <div className="mt-4 h-2 w-full rounded-full bg-gradient-to-r from-emerald-400 via-amber-300 to-rose-400">
            <div className="relative h-full w-full">
              <span
                className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-white shadow-[0_0_10px_rgba(255,255,255,0.85)]"
                style={{ left: `${Math.min((data.usAqi / 200) * 100, 100)}%` }}
              />
            </div>
          </div>

          <p className="mt-3.5 text-sm leading-relaxed text-[var(--text-secondary)]">
            {aqiMeta.description}
          </p>
        </GlassPanel>

        <GlassPanel variant="default" padding="md" className="flex flex-col justify-between">
          <div>
            <span className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-secondary)]">
              <Sun className="h-3.5 w-3.5 text-[var(--accent-warm)]" aria-hidden="true" />
              UV Exposure
            </span>
            <div className="mt-3 flex items-baseline gap-2.5">
              <span className="text-5xl font-light tracking-tight text-[var(--text-primary)] tabular-nums">
                {data.uvIndex}
              </span>
              <GlassBadge
                tone={
                  data.uvIndex >= 6
                    ? 'danger'
                    : data.uvIndex >= 3
                      ? 'warning'
                      : 'success'
                }
              >
                {getUvLabel(data.uvIndex)}
              </GlassBadge>
            </div>
          </div>

          <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-[var(--glass-border-subtle)] bg-[var(--glass-bg-subtle)] p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-warm)]" aria-hidden="true" />
            <span>{uvGuidance}</span>
          </div>
        </GlassPanel>
      </div>

      {/* 24-Hour AQI / UV Trend Chart */}
      <GlassPanel variant="default" padding="md" className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <span className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-secondary)]">
            24-Hour Forecast Trend
          </span>

          <SegmentedControl<AirChartMode>
            layoutId="air-chart-mode"
            ariaLabel="Select air quality trend metric"
            value={chartMode}
            onChange={setChartMode}
            options={[
              {
                value: 'aqi',
                label: 'US AQI',
                icon: <Wind className="h-3.5 w-3.5" aria-hidden="true" />,
              },
              {
                value: 'uv',
                label: 'UV Index',
                icon: <Sun className="h-3.5 w-3.5" aria-hidden="true" />,
              },
            ]}
          />
        </div>

        <div className="h-[240px] w-full sm:h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data.hourly}
              margin={{ top: 10, right: 12, left: -18, bottom: 0 }}
            >
              <defs>
                <linearGradient id="skylineAirGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor={chartMode === 'uv' ? '#fbbf24' : '#34d399'}
                    stopOpacity={0.45}
                  />
                  <stop
                    offset="95%"
                    stopColor={chartMode === 'uv' ? '#fbbf24' : '#34d399'}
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
              />
              <Tooltip content={<AirChartTooltip mode={chartMode} />} />
              <Area
                type="monotone"
                dataKey={chartMode === 'uv' ? 'uvIndex' : 'usAqi'}
                stroke={chartMode === 'uv' ? '#fbbf24' : '#34d399'}
                strokeWidth={2.5}
                fill="url(#skylineAirGrad)"
                dot={false}
                activeDot={{ r: 5, strokeWidth: 2, stroke: '#ffffff' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </GlassPanel>

      {/* Pollutants Grid */}
      <div>
        <h2 className="mb-3 px-1 text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-secondary)]">
          Pollutant Breakdown
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {data.pollutants.map((p) => {
            const pct = Math.min((p.value / Math.max(p.maxRef, 1)) * 100, 100)
            const tone =
              p.status === 'Low'
                ? 'success'
                : p.status === 'Moderate'
                  ? 'info'
                  : p.status === 'Elevated'
                    ? 'warning'
                    : 'danger'

            return (
              <GlassPanel key={p.key} variant="subtle" padding="md">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[var(--text-primary)]">
                    {p.symbol}
                  </span>
                  <GlassBadge tone={tone}>{p.status}</GlassBadge>
                </div>
                <p className="mt-0.5 text-[11px] text-[var(--text-tertiary)]">
                  {p.label}
                </p>

                <p className="mt-3 text-2xl font-light text-[var(--text-primary)] tabular-nums">
                  {p.value}{' '}
                  <span className="text-xs text-[var(--text-tertiary)]">{p.unit}</span>
                </p>

                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/12 light:bg-slate-900/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-300 via-amber-300 to-rose-400"
                    style={{ width: `${Math.max(pct, 6)}%` }}
                  />
                </div>
              </GlassPanel>
            )
          })}
        </div>
      </div>
    </div>
  )
}
