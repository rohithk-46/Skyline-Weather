import type { LocationPreset } from '../types/weather'

const GEOCODING_BASE_URL = 'https://geocoding-api.open-meteo.com/v1/search'

interface GeocodingResultItem {
  id: number
  name: string
  latitude: number
  longitude: number
  country?: string
  admin1?: string
}

interface GeocodingResponse {
  results?: GeocodingResultItem[]
}

export async function searchCities(
  query: string,
  signal?: AbortSignal,
): Promise<LocationPreset[]> {
  const trimmed = query.trim()
  if (trimmed.length < 2) return []

  const params = new URLSearchParams({
    name: trimmed,
    count: '8',
    language: 'en',
    format: 'json',
  })

  const response = await fetch(`${GEOCODING_BASE_URL}?${params.toString()}`, {
    signal,
  })
  if (!response.ok) {
    throw new Error(`City search failed (${response.status})`)
  }

  const data = (await response.json()) as GeocodingResponse
  return (data.results ?? []).map((item) => ({
    id: `om-${item.id}`,
    city: item.name,
    region: item.admin1 ?? item.country ?? 'Global',
    country: item.country ?? '',
    coordinates: {
      lat: Number(item.latitude.toFixed(4)),
      lon: Number(item.longitude.toFixed(4)),
    },
  }))
}
