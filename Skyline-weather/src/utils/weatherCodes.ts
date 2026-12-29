import type { AirQualitySummary, WeatherAtmosphere } from '../types/weather'

interface WmoMapping {
  label: string
  summary: string
  atmosphere: WeatherAtmosphere
}

export function mapWmoCode(code: number, isDay: boolean): WmoMapping {
  switch (code) {
    case 0:
      return {
        label: isDay ? 'Clear Sky' : 'Clear Night',
        summary: isDay
          ? 'Bright, unobstructed skies with strong solar visibility.'
          : 'Calm, star-lit skies with crisp nocturnal visibility.',
        atmosphere: isDay ? 'sunny' : 'night',
      }
    case 1:
      return {
        label: isDay ? 'Mainly Clear' : 'Mostly Clear',
        summary: isDay
          ? 'Mostly clear skies with a few light fair-weather clouds.'
          : 'Mostly clear evening with only scattered wispy clouds.',
        atmosphere: isDay ? 'sunny' : 'night',
      }
    case 2:
      return {
        label: 'Partly Cloudy',
        summary: isDay
          ? 'Balanced mix of drifting clouds and passing intervals of sun.'
          : 'Partly cloudy night with occasional breaks in cloud cover.',
        atmosphere: isDay ? 'cloudy' : 'night',
      }
    case 3:
      return {
        label: 'Overcast',
        summary: 'Thick layered cloud cover diffusing daylight across the horizon.',
        atmosphere: 'cloudy',
      }
    case 45:
    case 48:
      return {
        label: code === 48 ? 'Rime Fog' : 'Foggy',
        summary: 'Reduced horizontal visibility from low-lying mist and fog.',
        atmosphere: 'cloudy',
      }
    case 51:
    case 53:
    case 55:
      return {
        label: code === 55 ? 'Dense Drizzle' : 'Light Drizzle',
        summary: 'Fine, steady mist and light drizzle dampening surface air.',
        atmosphere: 'rainy',
      }
    case 56:
    case 57:
      return {
        label: 'Freezing Drizzle',
        summary: 'Chilly drizzle near freezing; surfaces may become slick.',
        atmosphere: 'snowy',
      }
    case 61:
    case 63:
    case 65:
      return {
        label: code === 65 ? 'Heavy Rain' : code === 63 ? 'Moderate Rain' : 'Light Rain',
        summary:
          code === 65
            ? 'Sustained heavy rainfall reducing visibility and warming humidity.'
            : 'Passing rain showers moving steadily through the area.',
        atmosphere: 'rainy',
      }
    case 66:
    case 67:
      return {
        label: 'Freezing Rain',
        summary: 'Supercooled rain forming light ice on exposed surfaces.',
        atmosphere: 'snowy',
      }
    case 71:
    case 73:
    case 75:
    case 77:
      return {
        label: code === 75 ? 'Heavy Snow' : code === 77 ? 'Snow Grains' : 'Light Snow',
        summary: 'Crisp sub-freezing conditions with falling snowflakes.',
        atmosphere: 'snowy',
      }
    case 80:
    case 81:
    case 82:
      return {
        label: code === 82 ? 'Violent Showers' : 'Rain Showers',
        summary: 'Intermittent convective showers with shifting intensity.',
        atmosphere: 'rainy',
      }
    case 85:
    case 86:
      return {
        label: 'Snow Showers',
        summary: 'Brief bursts of snowfall sweeping across cool air.',
        atmosphere: 'snowy',
      }
    case 95:
      return {
        label: 'Thunderstorm',
        summary: 'Active convective storm cell with lightning and gusty winds.',
        atmosphere: 'stormy',
      }
    case 96:
    case 99:
      return {
        label: 'Severe Thunderstorm',
        summary: 'Strong thunderstorm activity with heavy bursts and possible hail.',
        atmosphere: 'stormy',
      }
    default:
      return {
        label: isDay ? 'Variable Skies' : 'Night Skies',
        summary: 'Live conditions reported by Open-Meteo.',
        atmosphere: isDay ? 'cloudy' : 'night',
      }
  }
}

export function getUvLabel(uv: number): string {
  if (uv < 3) return 'Low'
  if (uv < 6) return 'Moderate'
  if (uv < 8) return 'High'
  if (uv < 11) return 'Very High'
  return 'Extreme'
}

export function degreesToCompass(degrees: number): string {
  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW']
  const index = Math.round(((degrees % 360) + 360) % 360 / 22.5) % 16
  return dirs[index]
}

export function getAqiCategory(aqi: number): {
  category: AirQualitySummary['category']
  description: string
} {
  if (aqi <= 50) {
    return {
      category: 'Good',
      description: 'Clean air with low particulate levels — ideal for outdoor activity.',
    }
  }
  if (aqi <= 100) {
    return {
      category: 'Moderate',
      description: 'Acceptable air quality; sensitive individuals may notice minor irritation.',
    }
  }
  if (aqi <= 150) {
    return {
      category: 'Sensitive',
      description: 'Elevated particulates may affect unusually sensitive groups.',
    }
  }
  return {
    category: 'Unhealthy',
    description: 'High pollutant concentration. Limit prolonged outdoor exertion.',
  }
}

export function formatHourLabel(isoTime: string, isNow: boolean): string {
  if (isNow) return 'Now'
  const match = isoTime.match(/T(\d{2}:\d{2})/)
  return match ? match[1] : isoTime
}

export function formatDayLabel(isoDate: string, index: number): { day: string; date: string } {
  const [year, month, day] = isoDate.split('-').map(Number)
  const dateObj = new Date(year, (month || 1) - 1, day || 1)
  const weekday =
    index === 0
      ? 'Today'
      : dateObj.toLocaleDateString('en-US', { weekday: 'short' })
  const shortDate = dateObj.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
  return { day: weekday, date: shortDate }
}

export function computeSunProgress(
  currentIso: string,
  sunriseIso: string,
  sunsetIso: string,
): { progress: number; sunrise: string; sunset: string; daylightDuration: string } {
  const extractTime = (iso: string) => {
    const m = iso.match(/T(\d{2}):(\d{2})/)
    if (!m) return { label: '--:--', minutes: 0 }
    return { label: `${m[1]}:${m[2]}`, minutes: Number(m[1]) * 60 + Number(m[2]) }
  }

  const now = extractTime(currentIso)
  const rise = extractTime(sunriseIso)
  const set = extractTime(sunsetIso)
  const daylightMin = Math.max(set.minutes - rise.minutes, 0)
  const hours = Math.floor(daylightMin / 60)
  const mins = daylightMin % 60

  let progress = 0
  if (daylightMin > 0) {
    if (now.minutes <= rise.minutes) progress = 0
    else if (now.minutes >= set.minutes) progress = 1
    else progress = (now.minutes - rise.minutes) / daylightMin
  }

  return {
    progress,
    sunrise: rise.label,
    sunset: set.label,
    daylightDuration: daylightMin > 0 ? `${hours}h ${String(mins).padStart(2, '0')}m` : '--',
  }
}
