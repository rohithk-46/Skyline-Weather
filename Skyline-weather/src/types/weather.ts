export type WeatherAtmosphere =
  | 'sunny'
  | 'cloudy'
  | 'rainy'
  | 'stormy'
  | 'night'
  | 'snowy'

export type TemperatureUnit = 'C' | 'F'

export type AppearanceMode = 'dark' | 'light'

export interface HourlyForecastItem {
  time: string
  tempC: number
  precipitationChance: number
  windSpeedKmh?: number
  humidity?: number
  uvIndex?: number
  atmosphere: WeatherAtmosphere
  isNow?: boolean
}

export interface DailyForecastItem {
  day: string
  date: string
  atmosphere: WeatherAtmosphere
  conditionLabel: string
  lowC: number
  highC: number
  precipitationChance: number
  precipitationSumMm?: number
  uvIndexMax?: number
  windSpeedMaxKmh?: number
  sunrise?: string
  sunset?: string
}

export interface WeatherMetrics {
  feelsLikeC: number
  humidity: number
  windSpeedKmh: number
  windDirection: string
  gustSpeedKmh: number
  uvIndex: number
  uvLabel: string
  visibilityKm: number
  pressureHpa: number
  pressureTrend: 'rising' | 'steady' | 'falling'
  dewPointC: number
  precipitationChance: number
  precipitationMm: number
}

export interface AirQualitySummary {
  aqi: number
  category: 'Good' | 'Moderate' | 'Sensitive' | 'Unhealthy'
  pm25: number
  pm10: number
  ozone: number
  description: string
}

export interface SunCycleInfo {
  sunrise: string
  sunset: string
  progress: number
  daylightDuration: string
}

export interface LocationPreset {
  id: string
  city: string
  region: string
  country: string
  coordinates: {
    lat: number
    lon: number
  }
}

export interface CityWeatherPreview extends LocationPreset {
  localTime: string
  atmosphere: WeatherAtmosphere
  conditionLabel: string
  conditionSummary: string
  tempC: number
  highC: number
  lowC: number
  metrics: WeatherMetrics
  airQuality: AirQualitySummary
  sunCycle: SunCycleInfo
  hourly: HourlyForecastItem[]
  daily: DailyForecastItem[]
  advisory?: string
  dataSource: 'open-meteo' | 'preview'
  fetchedAt?: number
}

export interface NavItemConfig {
  path: string
  label: string
  shortLabel: string
  iconName:
    | 'layout-grid'
    | 'calendar-days'
    | 'map'
    | 'wind'
    | 'map-pin'
    | 'settings'
}
