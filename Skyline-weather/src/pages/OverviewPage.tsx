import { Link } from 'react-router-dom'
import { ArrowRight, RefreshCw, Search } from 'lucide-react'
import { CurrentHero } from '../components/weather/CurrentHero'
import { HourlyStrip } from '../components/weather/HourlyStrip'
import { DailyForecastList } from '../components/weather/DailyForecastList'
import { MetricGrid } from '../components/weather/MetricGrid'
import { SunCycleCard } from '../components/weather/SunCycleCard'
import { AirQualityCard } from '../components/weather/AirQualityCard'
import { SavedLocationsStrip } from '../components/weather/SavedLocationsStrip'
import { GlassBadge } from '../components/ui/GlassBadge'
import { GlassButton } from '../components/ui/GlassButton'
import { WeatherDashboardSkeleton } from '../components/ui/Skeleton'
import { StateBanner } from '../components/ui/StateBanner'
import type {
  CityWeatherPreview,
  LocationPreset,
  TemperatureUnit,
} from '../types/weather'

interface OverviewPageProps {
  locations: LocationPreset[]
  activeLocation: LocationPreset
  onSelectLocation: (locationId: string) => void
  weather: CityWeatherPreview | null
  cachedWeatherById: Record<string, CityWeatherPreview>
  loading: boolean
  isRefreshing: boolean
  error: string | null
  onRefresh: () => void
  unit: TemperatureUnit
}

export function OverviewPage({
  locations,
  activeLocation,
  onSelectLocation,
  weather,
  cachedWeatherById,
  loading,
  isRefreshing,
  error,
  onRefresh,
  unit,
}: OverviewPageProps) {
  const updatedLabel = weather?.fetchedAt
    ? new Date(weather.fetchedAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })
    : null

  return (
    <div className="space-y-5 md:space-y-6">
      {/* Top utility header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <GlassBadge tone={error ? 'danger' : 'success'}>
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                error ? 'bg-rose-400' : 'bg-emerald-400'
              }`}
              aria-hidden="true"
            />
            <span>{error ? 'Offline · Retry' : 'Live · Open-Meteo'}</span>
          </GlassBadge>

          {updatedLabel && (
            <span className="text-[11px] text-[var(--text-tertiary)] tabular-nums">
              Updated {updatedLabel}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <GlassButton
            variant="secondary"
            size="sm"
            pill
            onClick={onRefresh}
            disabled={loading || isRefreshing}
            aria-label="Refresh weather data"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span className="hidden sm:inline">Refresh</span>
          </GlassButton>

          <Link
            to="/locations"
            className="liquid-glass-subtle inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--glass-border)] hover:text-[var(--text-primary)]"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Search cities</span>
          </Link>
        </div>
      </div>

      {/* Location Switcher */}
      <SavedLocationsStrip
        locations={locations}
        cachedWeatherById={cachedWeatherById}
        activeLocationId={activeLocation.id}
        onSelectLocation={onSelectLocation}
        unit={unit}
      />

      {/* Error state */}
      {error && (
        <StateBanner
          tone="error"
          title="Could not load live weather"
          description={`${error} Showing any previously cached readings below.`}
          actionLabel="Try again"
          onAction={onRefresh}
        />
      )}

      {/* Loading skeleton */}
      {loading && !weather && <WeatherDashboardSkeleton />}

      {/* Live weather dashboard */}
      {weather && (
        <>
          <CurrentHero weather={weather} unit={unit} />

          <HourlyStrip items={weather.hourly} unit={unit} />

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            <div className="xl:col-span-5">
              <DailyForecastList items={weather.daily} unit={unit} />
            </div>

            <div className="space-y-5 xl:col-span-7">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <SunCycleCard sunCycle={weather.sunCycle} />
                <AirQualityCard airQuality={weather.airQuality} />
              </div>

              <MetricGrid metrics={weather.metrics} unit={unit} />
            </div>
          </div>

          <div className="flex flex-col items-start justify-between gap-2 px-1 pt-1 text-[11px] text-[var(--text-tertiary)] sm:flex-row sm:items-center">
            <span>
              Live weather data provided by Open-Meteo Forecast &amp; Air Quality APIs.
            </span>
            <Link
              to="/forecast"
              className="inline-flex items-center gap-1 font-medium text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
            >
              Explore planned views
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        </>
      )}
    </div>
  )
}
