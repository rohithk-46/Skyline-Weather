import type { LocationPreset } from '../types/weather'

/**
 * Default global locations for Milestone 3 live Open-Meteo weather fetching.
 * Contains coordinates only — no fabricated weather readings.
 */
export const DEFAULT_LOCATIONS: LocationPreset[] = [
  {
    id: 'san-francisco',
    city: 'San Francisco',
    region: 'California',
    country: 'United States',
    coordinates: { lat: 37.7749, lon: -122.4194 },
  },
  {
    id: 'london',
    city: 'London',
    region: 'Greater London',
    country: 'United Kingdom',
    coordinates: { lat: 51.5072, lon: -0.1276 },
  },
  {
    id: 'tokyo',
    city: 'Tokyo',
    region: 'Kanto',
    country: 'Japan',
    coordinates: { lat: 35.6762, lon: 139.6503 },
  },
  {
    id: 'reykjavik',
    city: 'Reykjavik',
    region: 'Capital Region',
    country: 'Iceland',
    coordinates: { lat: 64.1466, lon: -21.9426 },
  },
  {
    id: 'mumbai',
    city: 'Mumbai',
    region: 'Maharashtra',
    country: 'India',
    coordinates: { lat: 19.076, lon: 72.8777 },
  },
  {
    id: 'seattle',
    city: 'Seattle',
    region: 'Washington',
    country: 'United States',
    coordinates: { lat: 47.6062, lon: -122.3321 },
  },
]
