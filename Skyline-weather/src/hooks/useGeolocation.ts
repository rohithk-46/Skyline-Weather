import { useCallback, useState } from 'react'
import type { LocationPreset } from '../types/weather'

interface UseGeolocationResult {
  locating: boolean
  error: string | null
  detectLocation: () => Promise<LocationPreset | null>
  clearError: () => void
}

export function useGeolocation(): UseGeolocationResult {
  const [locating, setLocating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const detectLocation = useCallback(async (): Promise<LocationPreset | null> => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setError('Geolocation is not supported by this browser.')
      return null
    }

    setLocating(true)
    setError(null)

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = Number(position.coords.latitude.toFixed(4))
          const lon = Number(position.coords.longitude.toFixed(4))
          setLocating(false)
          resolve({
            id: `geo-${lat}-${lon}`,
            city: 'Current Location',
            region: `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`,
            country: 'Detected via GPS',
            coordinates: { lat, lon },
          })
        },
        (geoErr) => {
          setLocating(false)
          if (geoErr.code === geoErr.PERMISSION_DENIED) {
            setError('Location permission denied. Search for a city manually instead.')
          } else {
            setError('Could not determine your location right now. Please try again.')
          }
          resolve(null)
        },
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
      )
    })
  }, [])

  const clearError = useCallback(() => setError(null), [])

  return { locating, error, detectLocation, clearError }
}
