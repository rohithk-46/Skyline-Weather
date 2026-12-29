import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { DEFAULT_LOCATIONS } from '../data/locations'
import type { LocationPreset } from '../types/weather'
import {
  LocationsContext,
  type LocationsContextValue,
} from './locationsStore'

const STORAGE_KEY = 'skyline-weather:locations:v1'

interface StoredLocations {
  savedLocations: LocationPreset[]
  favoriteIds: string[]
  activeLocationId: string
}

function loadLocations(): StoredLocations {
  const fallback: StoredLocations = {
    savedLocations: DEFAULT_LOCATIONS,
    favoriteIds: [DEFAULT_LOCATIONS[0].id],
    activeLocationId: DEFAULT_LOCATIONS[0].id,
  }
  if (typeof window === 'undefined') return fallback
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as Partial<StoredLocations>
    const saved =
      Array.isArray(parsed.savedLocations) && parsed.savedLocations.length > 0
        ? parsed.savedLocations
        : DEFAULT_LOCATIONS
    const activeId = saved.some((l) => l.id === parsed.activeLocationId)
      ? (parsed.activeLocationId as string)
      : saved[0].id
    const favorites = Array.isArray(parsed.favoriteIds)
      ? parsed.favoriteIds.filter((id) => saved.some((l) => l.id === id))
      : [saved[0].id]
    return { savedLocations: saved, favoriteIds: favorites, activeLocationId: activeId }
  } catch {
    return fallback
  }
}

export function LocationsProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StoredLocations>(loadLocations)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Ignore storage errors in private browsing
    }
  }, [state])

  const value = useMemo<LocationsContextValue>(() => {
    const sorted = [...state.savedLocations].sort((a, b) => {
      const aFav = state.favoriteIds.includes(a.id) ? 0 : 1
      const bFav = state.favoriteIds.includes(b.id) ? 0 : 1
      return aFav - bFav
    })

    const activeLocation =
      sorted.find((l) => l.id === state.activeLocationId) ?? sorted[0]

    return {
      savedLocations: sorted,
      favoriteIds: state.favoriteIds,
      activeLocationId: activeLocation.id,
      activeLocation,
      setActiveLocationId: (id) =>
        setState((prev) => ({
          ...prev,
          activeLocationId: prev.savedLocations.some((l) => l.id === id)
            ? id
            : prev.activeLocationId,
        })),
      addLocation: (location, makeActive = true) =>
        setState((prev) => {
          const exists = prev.savedLocations.some((l) => l.id === location.id)
          const nextSaved = exists
            ? prev.savedLocations
            : [location, ...prev.savedLocations]
          return {
            ...prev,
            savedLocations: nextSaved,
            activeLocationId: makeActive ? location.id : prev.activeLocationId,
          }
        }),
      removeLocation: (id) =>
        setState((prev) => {
          if (prev.savedLocations.length <= 1) return prev
          const nextSaved = prev.savedLocations.filter((l) => l.id !== id)
          const nextFavorites = prev.favoriteIds.filter((f) => f !== id)
          const nextActive =
            prev.activeLocationId === id ? nextSaved[0].id : prev.activeLocationId
          return {
            savedLocations: nextSaved,
            favoriteIds: nextFavorites,
            activeLocationId: nextActive,
          }
        }),
      toggleFavorite: (id) =>
        setState((prev) => ({
          ...prev,
          favoriteIds: prev.favoriteIds.includes(id)
            ? prev.favoriteIds.filter((f) => f !== id)
            : [...prev.favoriteIds, id],
        })),
      isFavorite: (id) => state.favoriteIds.includes(id),
    }
  }, [state])

  return (
    <LocationsContext.Provider value={value}>
      {children}
    </LocationsContext.Provider>
  )
}
