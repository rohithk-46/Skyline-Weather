import type {
  AirQualitySummary,
  CityWeatherPreview,
  LocationPreset,
} from '../types/weather'
import {
  computeSunProgress,
  degreesToCompass,
  formatDayLabel,
  formatHourLabel,
  getAqiCategory,
  getUvLabel,
  mapWmoCode,
} from '../utils/weatherCodes'

const FORECAST_BASE_URL = 'https://api.open-meteo.com/v1/forecast'
const AIR_QUALITY_BASE_URL = 'https://air-quality-api.open-meteo.com/v1/air-quality'

interface OpenMeteoForecastResponse {
  current: {
    time: string
    temperature_2m: number
    relative_humidity_2m: number
    apparent_temperature: number
    is_day: number
    precipitation: number
    weather_code: number
    pressure_msl: number
    wind_speed_10m: number
    wind_direction_10m: number
    wind_gusts_10m: number
  }
  hourly: {
    time: string[]
    temperature_2m: number[]
    precipitation_probability: (number | null)[]
    weather_code: number[]
    is_day: number[]
    uv_index: (number | null)[]
    visibility: (number | null)[]
    dew_point_2m: (number | null)[]
    pressure_msl: (number | null)[]
    relative_humidity_2m: (number | null)[]
    wind_speed_10m: (number | null)[]
  }
  daily: {
    time: string[]
    weather_code: number[]
    temperature_2m_max: number[]
    temperature_2m_min: number[]
    sunrise: string[]
    sunset: string[]
    uv_index_max: (number | null)[]
    precipitation_probability_max: (number | null)[]
    precipitation_sum: (number | null)[]
    wind_speed_10m_max: (number | null)[]
  }
}

interface OpenMeteoAirQualityResponse {
  current: {
    us_aqi: number | null
    pm10: number | null
    pm2_5: number | null
    ozone: number | null
  }
}

const DEFAULT_UNAVAILABLE_AQI: AirQualitySummary = {
  aqi: 0,
  category: 'Good',
  pm25: 0,
  pm10: 0,
  ozone: 0,
  description: 'Air quality reading temporarily unavailable for this location.',
}

async function fetchAirQuality(
  lat: number,
  lon: number,
  signal?: AbortSignal,
): Promise<AirQualitySummary> {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: 'us_aqi,pm10,pm2_5,ozone',
  })

  const response = await fetch(`${AIR_QUALITY_BASE_URL}?${params.toString()}`, {
    signal,
  })
  if (!response.ok) {
    throw new Error(`Air quality request failed (${response.status})`)
  }

  const data = (await response.json()) as OpenMeteoAirQualityResponse
  const aqi = Math.round(data.current.us_aqi ?? 0)
  const { category, description } = getAqiCategory(aqi)

  return {
    aqi,
    category,
    pm25: Number((data.current.pm2_5 ?? 0).toFixed(1)),
    pm10: Number((data.current.pm10 ?? 0).toFixed(1)),
    ozone: Math.round(data.current.ozone ?? 0),
    description,
  }
}

export async function fetchLiveWeatherForLocation(
  location: LocationPreset,
  signal?: AbortSignal,
): Promise<CityWeatherPreview> {
  const { lat, lon } = location.coordinates

  const forecastParams = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'is_day',
      'precipitation',
      'weather_code',
      'pressure_msl',
      'wind_speed_10m',
      'wind_direction_10m',
      'wind_gusts_10m',
    ].join(','),
    hourly: [
      'temperature_2m',
      'precipitation_probability',
      'weather_code',
      'is_day',
      'uv_index',
      'visibility',
      'dew_point_2m',
      'pressure_msl',
      'relative_humidity_2m',
      'wind_speed_10m',
    ].join(','),
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'sunrise',
      'sunset',
      'uv_index_max',
      'precipitation_probability_max',
      'precipitation_sum',
      'wind_speed_10m_max',
    ].join(','),
    timezone: 'auto',
    forecast_days: '7',
  })

  const [forecastRes, aqiResult] = await Promise.all([
    fetch(`${FORECAST_BASE_URL}?${forecastParams.toString()}`, { signal }),
    fetchAirQuality(lat, lon, signal).catch(() => DEFAULT_UNAVAILABLE_AQI),
  ])

  if (!forecastRes.ok) {
    throw new Error(`Open-Meteo forecast request failed (${forecastRes.status})`)
  }

  const data = (await forecastRes.json()) as OpenMeteoForecastResponse
  const current = data.current
  const isDay = current.is_day === 1
  const currentMapping = mapWmoCode(current.weather_code, isDay)

  // Locate current hour index in hourly array
  const currentHourKey = current.time.slice(0, 13)
  const foundIdx = data.hourly.time.findIndex((t) => t.startsWith(currentHourKey))
  const startIdx = foundIdx >= 0 ? foundIdx : 0

  const hourly = data.hourly.time.slice(startIdx, startIdx + 24).map((iso, offset) => {
    const idx = startIdx + offset
    const hourIsDay = data.hourly.is_day[idx] === 1
    const mapped = mapWmoCode(data.hourly.weather_code[idx] ?? 0, hourIsDay)
    return {
      time: formatHourLabel(iso, offset === 0),
      tempC: Math.round(data.hourly.temperature_2m[idx] ?? current.temperature_2m),
      precipitationChance: Math.round(data.hourly.precipitation_probability[idx] ?? 0),
      windSpeedKmh: Math.round(data.hourly.wind_speed_10m[idx] ?? current.wind_speed_10m),
      humidity: Math.round(data.hourly.relative_humidity_2m[idx] ?? current.relative_humidity_2m),
      uvIndex: Number((data.hourly.uv_index[idx] ?? 0).toFixed(1)),
      atmosphere: mapped.atmosphere,
      isNow: offset === 0,
    }
  })

  const extractClock = (iso?: string) => {
    if (!iso) return '--:--'
    const m = iso.match(/T(\d{2}:\d{2})/)
    return m ? m[1] : '--:--'
  }

  const daily = data.daily.time.map((iso, idx) => {
    const mapped = mapWmoCode(data.daily.weather_code[idx] ?? 0, true)
    const { day, date } = formatDayLabel(iso, idx)
    return {
      day,
      date,
      atmosphere: mapped.atmosphere,
      conditionLabel: mapped.label,
      lowC: Math.round(data.daily.temperature_2m_min[idx] ?? current.temperature_2m),
      highC: Math.round(data.daily.temperature_2m_max[idx] ?? current.temperature_2m),
      precipitationChance: Math.round(
        data.daily.precipitation_probability_max[idx] ?? 0,
      ),
      precipitationSumMm: Number((data.daily.precipitation_sum[idx] ?? 0).toFixed(1)),
      uvIndexMax: Number((data.daily.uv_index_max[idx] ?? 0).toFixed(1)),
      windSpeedMaxKmh: Math.round(data.daily.wind_speed_10m_max[idx] ?? 0),
      sunrise: extractClock(data.daily.sunrise[idx]),
      sunset: extractClock(data.daily.sunset[idx]),
    }
  })

  const currentUv = data.hourly.uv_index[startIdx] ?? data.daily.uv_index_max[0] ?? 0
  const currentVisMeters = data.hourly.visibility[startIdx] ?? 10000
  const currentDewPoint = data.hourly.dew_point_2m[startIdx] ?? current.temperature_2m - 4
  const currentPrecipChance = data.hourly.precipitation_probability[startIdx] ?? 0

  // Pressure trend comparing +3h vs current
  const futurePressure =
    data.hourly.pressure_msl[Math.min(startIdx + 3, data.hourly.pressure_msl.length - 1)] ??
    current.pressure_msl
  const pressureDiff = futurePressure - current.pressure_msl
  const pressureTrend =
    pressureDiff > 0.8 ? 'rising' : pressureDiff < -0.8 ? 'falling' : 'steady'

  const localTimeMatch = current.time.match(/T(\d{2}:\d{2})/)
  const localTime = localTimeMatch ? localTimeMatch[1] : '--:--'

  const sunCycle = computeSunProgress(
    current.time,
    data.daily.sunrise[0] ?? '',
    data.daily.sunset[0] ?? '',
  )

  return {
    ...location,
    localTime,
    atmosphere: currentMapping.atmosphere,
    conditionLabel: currentMapping.label,
    conditionSummary: currentMapping.summary,
    tempC: Math.round(current.temperature_2m),
    highC: Math.round(data.daily.temperature_2m_max[0] ?? current.temperature_2m),
    lowC: Math.round(data.daily.temperature_2m_min[0] ?? current.temperature_2m),
    metrics: {
      feelsLikeC: Math.round(current.apparent_temperature),
      humidity: Math.round(current.relative_humidity_2m),
      windSpeedKmh: Math.round(current.wind_speed_10m),
      windDirection: degreesToCompass(current.wind_direction_10m),
      gustSpeedKmh: Math.round(current.wind_gusts_10m),
      uvIndex: Number(currentUv.toFixed(1)),
      uvLabel: getUvLabel(currentUv),
      visibilityKm: Number((currentVisMeters / 1000).toFixed(1)),
      pressureHpa: Math.round(current.pressure_msl),
      pressureTrend,
      dewPointC: Math.round(currentDewPoint),
      precipitationChance: Math.round(currentPrecipChance),
      precipitationMm: Number(current.precipitation.toFixed(1)),
    },
    airQuality: aqiResult,
    sunCycle,
    hourly,
    daily,
    dataSource: 'open-meteo',
    fetchedAt: Date.now(),
  }
}
