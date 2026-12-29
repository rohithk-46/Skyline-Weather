import { createContext } from 'react'
import type { LocationPreset } from '../types/weather'

export interface LocationsContextValue {
  savedLocations: LocationPreset[]
  favoriteIds: string[]
  activeLocationId: string
  activeLocation: LocationPreset
  setActiveLocationId: (id: string) => void
  addLocation: (location: LocationPreset, makeActive?: boolean) => void
  removeLocation: (id: string) => void
  toggleFavorite: (id: string) => void
  isFavorite: (id: string) => boolean
}

export const LocationsContext = createContext<LocationsContextValue | null>(null)
