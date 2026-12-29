import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Loader2,
  MapPin,
  Navigation,
  Plus,
  Search,
  Star,
  Trash2,
} from 'lucide-react'
import { GlassBadge } from '../components/ui/GlassBadge'
import { GlassButton } from '../components/ui/GlassButton'
import { GlassPanel } from '../components/ui/GlassPanel'
import { StateBanner } from '../components/ui/StateBanner'
import { WeatherIcon } from '../components/ui/WeatherIcon'
import { useGeolocation } from '../hooks/useGeolocation'
import { useLocations } from '../hooks/useLocations'
import { searchCities } from '../services/geocodingService'
import type {
  CityWeatherPreview,
  LocationPreset,
  TemperatureUnit,
} from '../types/weather'
import { formatTemp } from '../utils/format'

interface LocationsPageProps {
  cachedWeatherById: Record<string, CityWeatherPreview>
  unit: TemperatureUnit
}

export function LocationsPage({
  cachedWeatherById,
  unit,
}: LocationsPageProps) {
  const navigate = useNavigate()
  const {
    savedLocations,
    activeLocationId,
    setActiveLocationId,
    addLocation,
    removeLocation,
    toggleFavorite,
    isFavorite,
  } = useLocations()

  const {
    locating,
    error: geoError,
    detectLocation,
    clearError: clearGeoError,
  } = useGeolocation()

  const [query, setQuery] = useState('')
  const [results, setResults] = useState<LocationPreset[]>([])
  const [searching, setSearching] = useState(false)
  const [searchError, setSearchError] = useState<string | null>(null)

  useEffect(() => {
    const trimmed = query.trim()
    if (trimmed.length < 2) {
      return
    }

    const controller = new AbortController()
    const timer = window.setTimeout(() => {
      setSearching(true)
      setSearchError(null)
      searchCities(trimmed, controller.signal)
        .then((items) => {
          if (controller.signal.aborted) return
          setResults(items)
          setSearching(false)
        })
        .catch((err: unknown) => {
          if (controller.signal.aborted) return
          setSearchError(
            err instanceof Error ? err.message : 'Unable to search cities.',
          )
          setSearching(false)
        })
    }, 300)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [query])

  const handleQueryChange = (value: string) => {
    setQuery(value)
    if (value.trim().length < 2) {
      setResults([])
      setSearchError(null)
      setSearching(false)
    }
  }

  const handleUseCurrentLocation = async () => {
    const detected = await detectLocation()
    if (detected) {
      addLocation(detected, true)
      navigate('/')
    }
  }

  const handleSelectSaved = (id: string) => {
    setActiveLocationId(id)
    navigate('/')
  }

  const handleAddResult = (loc: LocationPreset) => {
    addLocation(loc, true)
    setQuery('')
    setResults([])
    navigate('/')
  }

  return (
    <div className="space-y-5 md:space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-light tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Locations
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Search worldwide cities via Open-Meteo Geocoding or pin your favorites.
          </p>
        </div>

        <GlassButton
          variant="primary"
          size="sm"
          pill
          onClick={handleUseCurrentLocation}
          disabled={locating}
        >
          {locating ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{locating ? 'Detecting...' : 'Use Current Location'}</span>
        </GlassButton>
      </div>

      {/* Geolocation error banner */}
      {geoError && (
        <StateBanner
          tone="error"
          title="Location detection unavailable"
          description={geoError}
          actionLabel="Dismiss"
          onAction={clearGeoError}
        />
      )}

      {/* Search bar */}
      <GlassPanel variant="elevated" padding="sm" className="relative z-10">
        <div className="flex items-center gap-3 px-2 py-1">
          {searching ? (
            <Loader2
              className="h-4 w-4 shrink-0 animate-spin text-[var(--text-secondary)]"
              aria-hidden="true"
            />
          ) : (
            <Search
              className="h-4 w-4 shrink-0 text-[var(--text-secondary)]"
              aria-hidden="true"
            />
          )}
          <input
            type="search"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder="Search any city (e.g. Paris, Toronto, Bengaluru, Sydney)..."
            aria-label="Search cities worldwide"
            className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none"
          />
        </div>

        {searchError && (
          <p className="px-2 pt-2 text-xs text-[var(--badge-danger-text)]">
            {searchError}
          </p>
        )}

        {results.length > 0 && (
          <ul className="mt-2 divide-y divide-[var(--hairline)] border-t border-[var(--hairline)] pt-1">
            {results.map((item) => {
              const alreadySaved = savedLocations.some((s) => s.id === item.id)
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleAddResult(item)}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-[var(--glass-bg-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                  >
                    <div className="flex items-center gap-2.5">
                      <MapPin
                        className="h-4 w-4 shrink-0 text-[var(--accent-precip)]"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-sm font-medium text-[var(--text-primary)]">
                          {item.city}
                        </p>
                        <p className="text-xs text-[var(--text-tertiary)]">
                          {[item.region, item.country].filter(Boolean).join(', ')}
                        </p>
                      </div>
                    </div>

                    <GlassBadge tone={alreadySaved ? 'info' : 'neutral'}>
                      {alreadySaved ? (
                        'Open'
                      ) : (
                        <>
                          <Plus className="h-3 w-3" aria-hidden="true" />
                          <span>Add</span>
                        </>
                      )}
                    </GlassBadge>
                  </button>
                </li>
              )
            })}
          </ul>
        )}

        {query.trim().length >= 2 && !searching && !searchError && results.length === 0 && (
          <p className="px-3 pt-2.5 pb-1 text-xs text-[var(--text-tertiary)]">
            No matching cities found for &ldquo;{query.trim()}&rdquo;.
          </p>
        )}
      </GlassPanel>

      {/* Saved & Favorite Cities */}
      <div>
        <div className="mb-3 flex items-center justify-between px-1">
          <h2 className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-secondary)]">
            Saved Cities ({savedLocations.length})
          </h2>
          <span className="text-[11px] text-[var(--text-tertiary)]">
            Pinned cities appear first
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {savedLocations.map((loc) => {
            const live = cachedWeatherById[loc.id]
            const active = loc.id === activeLocationId
            const pinned = isFavorite(loc.id)

            return (
              <GlassPanel
                key={loc.id}
                variant={active ? 'elevated' : 'default'}
                padding="md"
                className={`flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5 ${
                  active ? 'border-[var(--glass-border-strong)]' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleSelectSaved(loc.id)}
                    className="flex-1 cursor-pointer text-left focus-visible:outline-none"
                  >
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
                        {loc.city}
                      </h3>
                      {active && <GlassBadge tone="info">Active</GlassBadge>}
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">
                      {[loc.region, loc.country].filter(Boolean).join(', ')}
                    </p>
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => toggleFavorite(loc.id)}
                      aria-label={pinned ? `Unpin ${loc.city}` : `Pin ${loc.city}`}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-transparent text-[var(--text-secondary)] transition hover:bg-[var(--glass-bg-subtle)] hover:text-[var(--text-primary)]"
                    >
                      <Star
                        className={`h-4 w-4 ${
                          pinned
                            ? 'fill-amber-300 text-amber-300'
                            : 'opacity-65'
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    {savedLocations.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeLocation(loc.id)}
                        aria-label={`Remove ${loc.city}`}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-transparent text-[var(--text-tertiary)] transition hover:bg-rose-500/15 hover:text-[var(--badge-danger-text)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleSelectSaved(loc.id)}
                  className="mt-5 flex w-full cursor-pointer items-end justify-between border-t border-[var(--hairline)] pt-3.5 text-left"
                >
                  {live ? (
                    <>
                      <div className="flex items-center gap-2.5">
                        <WeatherIcon atmosphere={live.atmosphere} className="h-5 w-5" />
                        <div>
                          <p className="text-xs font-medium text-[var(--text-primary)]">
                            {live.conditionLabel}
                          </p>
                          <p className="text-[11px] text-[var(--text-tertiary)] tabular-nums">
                            {live.localTime} local
                          </p>
                        </div>
                      </div>
                      <span className="text-3xl font-light tracking-tight text-[var(--text-primary)] tabular-nums">
                        {formatTemp(live.tempC, unit)}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="text-xs text-[var(--text-tertiary)]">
                        Tap to load live readings
                      </span>
                      <span className="text-[11px] tabular-nums text-[var(--text-tertiary)]">
                        {loc.coordinates.lat.toFixed(2)}°, {loc.coordinates.lon.toFixed(2)}°
                      </span>
                    </>
                  )}
                </button>
              </GlassPanel>
            )
          })}
        </div>
      </div>
    </div>
  )
}
