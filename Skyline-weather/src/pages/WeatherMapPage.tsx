import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { CloudRain, Layers, MapPin } from 'lucide-react'
import { GlassBadge } from '../components/ui/GlassBadge'
import { GlassButton } from '../components/ui/GlassButton'
import { GlassPanel } from '../components/ui/GlassPanel'
import { SegmentedControl } from '../components/ui/SegmentedControl'
import type {
  AppearanceMode,
  CityWeatherPreview,
  LocationPreset,
  TemperatureUnit,
} from '../types/weather'
import { formatTemp } from '../utils/format'

type BaseLayerId = 'dark' | 'light' | 'street'

const BASE_TILES: Record<BaseLayerId, { url: string; attribution: string }> = {
  dark: {
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; OpenStreetMap &copy; CARTO',
  },
  light: {
    url: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; OpenStreetMap &copy; CARTO',
  },
  street: {
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
  },
}

interface RainViewerMeta {
  host: string
  radar?: {
    past?: { path: string; time: number }[]
  }
}

interface WeatherMapPageProps {
  locations: LocationPreset[]
  activeLocation: LocationPreset
  onSelectLocation: (id: string) => void
  cachedWeatherById: Record<string, CityWeatherPreview>
  unit: TemperatureUnit
  appearance: AppearanceMode
}

export function WeatherMapPage({
  locations,
  activeLocation,
  onSelectLocation,
  cachedWeatherById,
  unit,
  appearance,
}: WeatherMapPageProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<L.Map | null>(null)
  const baseLayerRef = useRef<L.TileLayer | null>(null)
  const radarLayerRef = useRef<L.TileLayer | null>(null)
  const markersLayerRef = useRef<L.LayerGroup | null>(null)

  const [baseLayer, setBaseLayer] = useState<BaseLayerId>(
    appearance === 'light' ? 'light' : 'dark',
  )
  const [radarEnabled, setRadarEnabled] = useState<boolean>(true)
  const [radarStatus, setRadarStatus] = useState<'loading' | 'live' | 'unavailable'>('loading')

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return

    const map = L.map(mapContainerRef.current, {
      center: [activeLocation.coordinates.lat, activeLocation.coordinates.lon],
      zoom: 6,
      zoomControl: true,
    })

    const initialTile = BASE_TILES[baseLayer]
    baseLayerRef.current = L.tileLayer(initialTile.url, {
      attribution: initialTile.attribution,
      maxZoom: 18,
    }).addTo(map)

    markersLayerRef.current = L.layerGroup().addTo(map)
    mapRef.current = map

    return () => {
      map.remove()
      mapRef.current = null
      baseLayerRef.current = null
      radarLayerRef.current = null
      markersLayerRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Switch base tile layer cleanly
  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    if (baseLayerRef.current) {
      map.removeLayer(baseLayerRef.current)
    }
    const tile = BASE_TILES[baseLayer]
    baseLayerRef.current = L.tileLayer(tile.url, {
      attribution: tile.attribution,
      maxZoom: 18,
    }).addTo(map)
    baseLayerRef.current.bringToBack()
  }, [baseLayer])

  // Fly smoothly to newly selected active location
  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    map.flyTo(
      [activeLocation.coordinates.lat, activeLocation.coordinates.lon],
      Math.max(map.getZoom(), 6),
      { duration: 0.9 },
    )
  }, [activeLocation.coordinates.lat, activeLocation.coordinates.lon])

  // Toggle live RainViewer precipitation radar layer
  useEffect(() => {
    const map = mapRef.current
    if (!map) return

    if (!radarEnabled) {
      if (radarLayerRef.current) {
        map.removeLayer(radarLayerRef.current)
        radarLayerRef.current = null
      }
      return
    }

    const controller = new AbortController()
    fetch('https://api.rainviewer.com/public/weather-maps.json', {
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error('Radar metadata unavailable')
        return res.json() as Promise<RainViewerMeta>
      })
      .then((meta) => {
        if (controller.signal.aborted || !mapRef.current) return
        const frames = meta.radar?.past ?? []
        const latest = frames[frames.length - 1]
        if (!latest) {
          setRadarStatus('unavailable')
          return
        }
        if (radarLayerRef.current) {
          mapRef.current.removeLayer(radarLayerRef.current)
        }
        radarLayerRef.current = L.tileLayer(
          `${meta.host}${latest.path}/256/{z}/{x}/{y}/2/1_1.png`,
          {
            opacity: 0.58,
            zIndex: 20,
            attribution: 'Radar &copy; RainViewer',
          },
        ).addTo(mapRef.current)
        setRadarStatus('live')
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setRadarStatus('unavailable')
        }
      })

    return () => controller.abort()
  }, [radarEnabled])

  // Render crisp custom HTML markers for saved cities
  useEffect(() => {
    const group = markersLayerRef.current
    if (!group) return
    group.clearLayers()

    locations.forEach((loc) => {
      const live = cachedWeatherById[loc.id]
      const isActive = loc.id === activeLocation.id
      const badgeLabel = live ? `${formatTemp(live.tempC, unit)}` : loc.city.slice(0, 3)

      const icon = L.divIcon({
        className: 'skyline-map-marker',
        html: `<div style="
          display:inline-flex;align-items:center;gap:6px;padding:5px 10px;
          border-radius:999px;font-size:12px;font-weight:600;white-space:nowrap;
          color:${isActive ? '#0c1322' : '#ffffff'};
          background:${isActive ? 'rgba(255,255,255,0.92)' : 'rgba(15,23,42,0.78)'};
          border:1px solid ${isActive ? 'rgba(56,189,248,0.85)' : 'rgba(255,255,255,0.32)'};
          box-shadow:0 8px 24px -6px rgba(0,0,0,0.5);
          backdrop-filter:blur(10px);
        ">
          <span>${loc.city}</span>
          ${live ? `<span style="opacity:0.85">${badgeLabel}</span>` : ''}
        </div>`,
        iconSize: [0, 0],
        iconAnchor: [38, 16],
      })

      const marker = L.marker(
        [loc.coordinates.lat, loc.coordinates.lon],
        { icon },
      )
      marker.bindPopup(
        `<div style="font-family:Inter,sans-serif;min-width:140px;">
          <div style="font-weight:600;font-size:13px;">${loc.city}</div>
          <div style="font-size:11px;opacity:0.75;">${[loc.region, loc.country].filter(Boolean).join(', ')}</div>
          ${
            live
              ? `<div style="margin-top:6px;font-size:12px;"><strong>${formatTemp(live.tempC, unit)}</strong> · ${live.conditionLabel}</div>`
              : `<div style="margin-top:6px;font-size:11px;opacity:0.75;">Select to fetch live readings</div>`
          }
        </div>`,
      )
      marker.on('click', () => onSelectLocation(loc.id))
      marker.addTo(group)
    })
  }, [locations, cachedWeatherById, activeLocation.id, unit, onSelectLocation])

  return (
    <div className="space-y-4 md:space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-light tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Weather Map &amp; Radar
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Interactive global radar centered on {activeLocation.city}
          </p>
        </div>

        <GlassBadge
          tone={
            !radarEnabled
              ? 'neutral'
              : radarStatus === 'live'
                ? 'info'
                : radarStatus === 'unavailable'
                  ? 'warning'
                  : 'neutral'
          }
        >
          <CloudRain className="h-3 w-3" aria-hidden="true" />
          <span>
            {!radarEnabled
              ? 'Radar Off'
              : radarStatus === 'live'
                ? 'Radar · RainViewer'
                : radarStatus === 'unavailable'
                  ? 'Radar Unavailable'
                  : 'Loading Radar...'}
          </span>
        </GlassBadge>
      </div>

      {/* Controls Bar */}
      <GlassPanel
        variant="default"
        padding="sm"
        className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"
      >
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
          <SegmentedControl<BaseLayerId>
            layoutId="map-base-layer"
            ariaLabel="Map base layer"
            value={baseLayer}
            onChange={setBaseLayer}
            options={[
              { value: 'dark', label: 'Dark' },
              { value: 'light', label: 'Light' },
              { value: 'street', label: 'Street' },
            ]}
          />
        </div>

        <GlassButton
          variant={radarEnabled ? 'primary' : 'secondary'}
          size="sm"
          pill
          onClick={() => setRadarEnabled((v) => !v)}
        >
          <CloudRain className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{radarEnabled ? 'Precipitation Radar On' : 'Enable Radar'}</span>
        </GlassButton>
      </GlassPanel>

      {/* Map Canvas */}
      <GlassPanel variant="elevated" padding="none" sheen={false} className="overflow-hidden">
        <div
          ref={mapContainerRef}
          className="h-[440px] w-full sm:h-[520px]"
          aria-label="Interactive weather radar map"
        />
      </GlassPanel>

      {/* Quick City Jump Strip */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {locations.map((loc) => {
          const isActive = loc.id === activeLocation.id
          return (
            <button
              key={loc.id}
              type="button"
              onClick={() => onSelectLocation(loc.id)}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                isActive
                  ? 'glass-pill-active text-[var(--text-primary)]'
                  : 'border-[var(--glass-border-subtle)] bg-[var(--glass-bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <MapPin className="h-3 w-3" aria-hidden="true" />
              <span>{loc.city}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
