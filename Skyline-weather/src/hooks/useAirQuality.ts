import { useCallback, useEffect, useRef, useState } from 'react'
import {
  fetchExtendedAirQuality,
  type ExtendedAirQualityData,
} from '../services/airQualityService'
import type { LocationPreset } from '../types/weather'

const CACHE_TTL_MS = 5 * 60 * 1000

interface CacheEntry {
  data: ExtendedAirQualityData
  timestamp: number
}

export function useAirQuality(location: LocationPreset) {
  const cacheRef = useRef<Map<string, CacheEntry>>(new Map())
  const [byId, setById] = useState<Record<string, ExtendedAirQualityData>>({})
  const [error, setError] = useState<string | null>(null)
  const [fetching, setFetching] = useState<boolean>(false)
  const [token, setToken] = useState<number>(0)

  const refresh = useCallback(() => {
    cacheRef.current.delete(location.id)
    setToken((t) => t + 1)
  }, [location.id])

  useEffect(() => {
    const controller = new AbortController()
    const cached = cacheRef.current.get(location.id)
    const isFresh =
      cached && Date.now() - cached.timestamp < CACHE_TTL_MS && token === 0

    if (isFresh) {
      return () => controller.abort()
    }

    let cancelled = false
    fetchExtendedAirQuality(location, controller.signal)
      .then((res) => {
        if (cancelled || controller.signal.aborted) return
        cacheRef.current.set(location.id, { data: res, timestamp: Date.now() })
        setById((prev) => ({ ...prev, [location.id]: res }))
        setError(null)
        setFetching(false)
      })
      .catch((err: unknown) => {
        if (cancelled || controller.signal.aborted) return
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load air quality data.',
        )
        setFetching(false)
      })

    return () => {
      cancelled = true
      controller.abort()
    }
  }, [location, token])

  const data = byId[location.id] ?? null
  const loading = !data && !error

  return {
    data,
    loading: loading || (fetching && !data),
    error,
    refresh,
  }
}
