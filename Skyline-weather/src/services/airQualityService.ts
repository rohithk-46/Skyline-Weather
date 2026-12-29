import type { LocationPreset } from '../types/weather'

const AIR_QUALITY_BASE_URL = 'https://air-quality-api.open-meteo.com/v1/air-quality'

export interface PollutantReading {
  key: string
  label: string
  symbol: string
  value: number
  unit: string
  maxRef: number
  status: 'Low' | 'Moderate' | 'Elevated' | 'High'
}

export interface HourlyAirPoint {
  time: string
  usAqi: number
  uvIndex: number
  pm25: number
  ozone: number
}

export interface ExtendedAirQualityData {
  usAqi: number
  europeanAqi: number
  uvIndex: number
  pollutants: PollutantReading[]
  hourly: HourlyAirPoint[]
  fetchedAt: number
}

interface RawAirQualityResponse {
  current: {
    time: string
    us_aqi: number | null
    european_aqi: number | null
    pm10: number | null
    pm2_5: number | null
    ozone: number | null
    nitrogen_dioxide: number | null
    sulphur_dioxide: number | null
    carbon_monoxide: number | null
    uv_index: number | null
    dust: number | null
  }
  hourly: {
    time: string[]
    us_aqi: (number | null)[]
    pm2_5: (number | null)[]
    ozone: (number | null)[]
    uv_index: (number | null)[]
  }
}

function classify(value: number, maxRef: number): PollutantReading['status'] {
  const ratio = value / Math.max(maxRef, 1)
  if (ratio < 0.3) return 'Low'
  if (ratio < 0.6) return 'Moderate'
  if (ratio < 0.85) return 'Elevated'
  return 'High'
}

export async function fetchExtendedAirQuality(
  location: LocationPreset,
  signal?: AbortSignal,
): Promise<ExtendedAirQualityData> {
  const { lat, lon } = location.coordinates
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: [
      'us_aqi',
      'european_aqi',
      'pm10',
      'pm2_5',
      'ozone',
      'nitrogen_dioxide',
      'sulphur_dioxide',
      'carbon_monoxide',
      'uv_index',
      'dust',
    ].join(','),
    hourly: 'us_aqi,pm2_5,ozone,uv_index',
    timezone: 'auto',
    forecast_days: '2',
  })

  const response = await fetch(`${AIR_QUALITY_BASE_URL}?${params.toString()}`, {
    signal,
  })
  if (!response.ok) {
    throw new Error(`Air quality request failed (${response.status})`)
  }

  const data = (await response.json()) as RawAirQualityResponse
  const c = data.current

  const currentHourKey = c.time.slice(0, 13)
  const foundIdx = data.hourly.time.findIndex((t) => t.startsWith(currentHourKey))
  const startIdx = foundIdx >= 0 ? foundIdx : 0

  const hourly: HourlyAirPoint[] = data.hourly.time
    .slice(startIdx, startIdx + 24)
    .map((iso, offset) => {
      const idx = startIdx + offset
      const match = iso.match(/T(\d{2}:\d{2})/)
      return {
        time: offset === 0 ? 'Now' : (match ? match[1] : iso),
        usAqi: Math.round(data.hourly.us_aqi[idx] ?? 0),
        uvIndex: Number((data.hourly.uv_index[idx] ?? 0).toFixed(1)),
        pm25: Number((data.hourly.pm2_5[idx] ?? 0).toFixed(1)),
        ozone: Math.round(data.hourly.ozone[idx] ?? 0),
      }
    })

  const pm25 = Number((c.pm2_5 ?? 0).toFixed(1))
  const pm10 = Number((c.pm10 ?? 0).toFixed(1))
  const ozone = Math.round(c.ozone ?? 0)
  const no2 = Number((c.nitrogen_dioxide ?? 0).toFixed(1))
  const so2 = Number((c.sulphur_dioxide ?? 0).toFixed(1))
  const co = Math.round(c.carbon_monoxide ?? 0)
  const dust = Number((c.dust ?? 0).toFixed(1))

  const pollutants: PollutantReading[] = [
    { key: 'pm25', label: 'Fine Particulates', symbol: 'PM2.5', value: pm25, unit: 'µg/m³', maxRef: 50, status: classify(pm25, 50) },
    { key: 'pm10', label: 'Coarse Particulates', symbol: 'PM10', value: pm10, unit: 'µg/m³', maxRef: 100, status: classify(pm10, 100) },
    { key: 'o3', label: 'Ground Ozone', symbol: 'O₃', value: ozone, unit: 'µg/m³', maxRef: 180, status: classify(ozone, 180) },
    { key: 'no2', label: 'Nitrogen Dioxide', symbol: 'NO₂', value: no2, unit: 'µg/m³', maxRef: 100, status: classify(no2, 100) },
    { key: 'so2', label: 'Sulphur Dioxide', symbol: 'SO₂', value: so2, unit: 'µg/m³', maxRef: 75, status: classify(so2, 75) },
    { key: 'co', label: 'Carbon Monoxide', symbol: 'CO', value: co, unit: 'µg/m³', maxRef: 4000, status: classify(co, 4000) },
    { key: 'dust', label: 'Mineral Dust', symbol: 'Dust', value: dust, unit: 'µg/m³', maxRef: 80, status: classify(dust, 80) },
  ]

  return {
    usAqi: Math.round(c.us_aqi ?? 0),
    europeanAqi: Math.round(c.european_aqi ?? 0),
    uvIndex: Number((c.uv_index ?? 0).toFixed(1)),
    pollutants,
    hourly,
    fetchedAt: Date.now(),
  }
}
