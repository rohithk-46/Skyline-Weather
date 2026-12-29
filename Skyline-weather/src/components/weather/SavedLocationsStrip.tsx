import { Compass, MapPin } from 'lucide-react'
import type {
  CityWeatherPreview,
  LocationPreset,
  TemperatureUnit,
} from '../../types/weather'
import { formatTemp } from '../../utils/format'
import { WeatherIcon } from '../ui/WeatherIcon'

interface SavedLocationsStripProps {
  locations: LocationPreset[]
  cachedWeatherById: Record<string, CityWeatherPreview>
  activeLocationId: string
  onSelectLocation: (locationId: string) => void
  unit: TemperatureUnit
}

export function SavedLocationsStrip({
  locations,
  cachedWeatherById,
  activeLocationId,
  onSelectLocation,
  unit,
}: SavedLocationsStripProps) {
  return (
    <section aria-label="Switch active location">
      <div className="mb-2.5 flex items-center justify-between px-1">
        <span className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-secondary)]">
          <Compass className="h-3.5 w-3.5" aria-hidden="true" />
          Global Locations
        </span>
        <span className="text-[11px] text-[var(--text-tertiary)]">
          Select a city for live Open-Meteo readings
        </span>
      </div>

      <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1">
        {locations.map((loc) => {
          const isActive = loc.id === activeLocationId
          const live = cachedWeatherById[loc.id]

          return (
            <button
              key={loc.id}
              type="button"
              onClick={() => onSelectLocation(loc.id)}
              className={`group flex shrink-0 cursor-pointer items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
                isActive
                  ? 'liquid-glass-elevated border-[var(--glass-border-strong)] text-[var(--text-primary)]'
                  : 'liquid-glass-subtle border-[var(--glass-border-subtle)] text-[var(--text-secondary)] hover:border-[var(--glass-border)] hover:text-[var(--text-primary)]'
              }`}
              aria-pressed={isActive}
            >
              {live ? (
                <WeatherIcon
                  atmosphere={live.atmosphere}
                  className={`h-4 w-4 transition-transform duration-200 ${
                    isActive ? 'scale-110' : 'group-hover:scale-105'
                  }`}
                />
              ) : (
                <MapPin className="h-4 w-4 opacity-70" aria-hidden="true" />
              )}
              <div className="leading-tight">
                <p className="text-xs font-semibold text-[var(--text-primary)]">{loc.city}</p>
                <p className="text-[10px] capitalize text-[var(--text-tertiary)]">
                  {live ? live.atmosphere : loc.country}
                </p>
              </div>
              {live && (
                <span className="ml-1 text-sm font-light text-[var(--text-primary)] tabular-nums">
                  {formatTemp(live.tempC, unit)}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </section>
  )
}
