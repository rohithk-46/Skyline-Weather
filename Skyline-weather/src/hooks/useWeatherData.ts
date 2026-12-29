import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchLiveWeatherForLocation } from '../services/weatherService'
import type { CityWeatherPreview, LocationPreset } from '../types/weather'

const CACHE_TTL_MS = 5 * 60 * 1000 // 5 minutes

interface CacheEntry {
  data: CityWeatherPreview
  timestamp: number
}

interface UseWeatherDataResult {
  weather: CityWeatherPreview | null
  cachedWeatherById: Record<string, CityWeatherPreview>
  loading: boolean
  isRefreshing: boolean
  error: string | null
  refresh: () => void
}

export function useWeatherData(location: LocationPreset): UseWeatherDataResult {
  const cacheRef = useRef<Map<string, CacheEntry>>(new Map())
  const [cachedWeatherById, setCachedWeatherById] = useState<
    Record<string, CityWeatherPreview>
  >({})
  const [weather, setWeather] = useState<CityWeatherPreview | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const [refreshToken, setRefreshToken] = useState<number>(0)

  const refresh = useCallback(() => {
    cacheRef.current.delete(location.id)
    setRefreshToken((prev) => prev + 1)
  }, [location.id])

  useEffect(() => {
    const controller = new AbortController()
    const cached = cacheRef.current.get(location.id)
    const isFresh =
      cached && Date.now() - cached.timestamp < CACHE_TTL_MS && refreshToken === 0

    if (isFresh && cached) {
      setWeather(cached.data)
      setError(null)
      setLoading(false)
      setIsRefreshing(false)
      return () => controller.abort()
    }

    if (cached) {
      setWeather(cached.data)
      setIsRefreshing(true)
    } else {
      setLoading(true)
    }
    setError(null)

    fetchLiveWeatherForLocation(location, controller.signal)
      .then((liveData) => {
        if (controller.signal.aborted) return
        cacheRef.current.set(location.id, {
          data: liveData,
          timestamp: Date.now(),
        })
        setWeather(liveData)
        setCachedWeatherById((prev) => ({
          ...prev,
          [location.id]: liveData,
        }))
        setLoading(false)
        setIsRefreshing(false)
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to reach Open-Meteo right now.'
        setError(message)
        setLoading(false)
        setIsRefreshing(false)
      })

    return () => controller.abort()
  }, [location, refreshToken])

  return {
    weather,
    cachedWeatherById,
    loading,
    isRefreshing,
    error,
    refresh,
  }
}
