import type { TemperatureUnit, WeatherAtmosphere } from '../types/weather'

export function convertTemp(tempC: number, unit: TemperatureUnit): number {
  if (unit === 'F') {
    return Math.round((tempC * 9) / 5 + 32)
  }
  return Math.round(tempC)
}

export function formatTemp(tempC: number, unit: TemperatureUnit): string {
  return `${convertTemp(tempC, unit)}°`
}

export function formatWind(speedKmh: number, unit: TemperatureUnit): string {
  if (unit === 'F') {
    const mph = Math.round(speedKmh * 0.621371)
    return `${mph} mph`
  }
  return `${Math.round(speedKmh)} km/h`
}

export function formatVisibility(km: number, unit: TemperatureUnit): string {
  if (unit === 'F') {
    const miles = (km * 0.621371).toFixed(1)
    return `${miles} mi`
  }
  return `${km.toFixed(1)} km`
}

export const ATMOSPHERE_META: Record<
  WeatherAtmosphere,
  { label: string; accent: string }
> = {
  sunny: { label: 'Sunny', accent: '#f5b84b' },
  cloudy: { label: 'Cloudy', accent: '#8cb4dc' },
  rainy: { label: 'Rainy', accent: '#5fa8e8' },
  stormy: { label: 'Stormy', accent: '#a795f6' },
  night: { label: 'Night', accent: '#7da5f8' },
  snowy: { label: 'Snowy', accent: '#b7dff8' },
}
