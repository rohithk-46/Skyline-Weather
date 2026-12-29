import type { CityWeatherPreview, TemperatureUnit } from '../types/weather'
import { formatTemp, formatWind } from './format'

export interface WeatherInsight {
  id: string
  category: 'Clothing' | 'Outdoor' | 'Commute' | 'Health'
  title: string
  detail: string
}

export function buildWeatherInsights(
  weather: CityWeatherPreview,
  unit: TemperatureUnit,
): WeatherInsight[] {
  const insights: WeatherInsight[] = []
  const feels = weather.metrics.feelsLikeC
  const rain = weather.metrics.precipitationChance
  const wind = weather.metrics.windSpeedKmh
  const uv = weather.metrics.uvIndex
  const aqi = weather.airQuality.aqi

  // Clothing insight
  let clothingTitle = 'Comfortable light layers'
  let clothingDetail = `Feels like ${formatTemp(feels, unit)} in ${weather.city}. Breathable cotton or a light shirt fits well.`
  if (feels <= 4) {
    clothingTitle = 'Bundle up for cold air'
    clothingDetail = `Feels like ${formatTemp(feels, unit)}. Wear an insulated coat, scarf, and warm layers.`
  } else if (feels <= 13) {
    clothingTitle = 'Pack a medium jacket'
    clothingDetail = `Feels like ${formatTemp(feels, unit)} with ${weather.metrics.humidity}% humidity. A sweater or light jacket is recommended.`
  } else if (feels >= 29) {
    clothingTitle = 'Stay cool & hydrated'
    clothingDetail = `Feels like ${formatTemp(feels, unit)}. Light, loose fabrics and extra water are ideal.`
  }
  insights.push({
    id: 'clothing',
    category: 'Clothing',
    title: clothingTitle,
    detail: clothingDetail,
  })

  // Commute insight
  let commuteTitle = 'Smooth travel conditions'
  let commuteDetail = `Visibility is ${weather.metrics.visibilityKm.toFixed(1)} km with ${formatWind(wind, unit)} winds.`
  if (weather.atmosphere === 'stormy') {
    commuteTitle = 'Allow extra commute time'
    commuteDetail = `Active thunderstorms with gusts up to ${formatWind(weather.metrics.gustSpeedKmh, unit)}. Expect slower traffic.`
  } else if (rain >= 60) {
    commuteTitle = 'Bring an umbrella'
    commuteDetail = `${rain}% chance of precipitation right now. Waterproof footwear or outerwear will help.`
  } else if (weather.atmosphere === 'snowy') {
    commuteTitle = 'Watch for slick roads'
    commuteDetail = `Snowy conditions and reduced visibility (${weather.metrics.visibilityKm.toFixed(1)} km). Take extra care traveling.`
  } else if (wind >= 30) {
    commuteTitle = 'Expect gusty crosswinds'
    commuteDetail = `Sustained winds around ${formatWind(wind, unit)} with higher gusts.`
  }
  insights.push({
    id: 'commute',
    category: 'Commute',
    title: commuteTitle,
    detail: commuteDetail,
  })

  // Health / UV / AQI insight
  if (aqi > 100) {
    insights.push({
      id: 'health',
      category: 'Health',
      title: 'Limit prolonged outdoor exertion',
      detail: `Current US AQI is ${aqi} (${weather.airQuality.category}). Keep indoor air filtered if sensitive.`,
    })
  } else if (uv >= 6) {
    insights.push({
      id: 'health',
      category: 'Health',
      title: 'Apply UV protection',
      detail: `UV Index is ${uv} (${weather.metrics.uvLabel}). Wear SPF 30+ and sunglasses between midday hours.`,
    })
  } else {
    insights.push({
      id: 'health',
      category: 'Health',
      title: 'Great conditions outside',
      detail: `Air quality is ${weather.airQuality.category} (${aqi} US AQI) with ${weather.metrics.uvLabel.toLowerCase()} UV (${uv}).`,
    })
  }

  return insights
}

export function answerWeatherQuestion(
  question: string,
  weather: CityWeatherPreview,
  unit: TemperatureUnit,
): string {
  const q = question.toLowerCase()
  const feels = formatTemp(weather.metrics.feelsLikeC, unit)
  const temp = formatTemp(weather.tempC, unit)
  const rain = weather.metrics.precipitationChance

  if (q.includes('wear') || q.includes('cloth') || q.includes('jacket') || q.includes('coat')) {
    const insight = buildWeatherInsights(weather, unit).find((i) => i.id === 'clothing')
    return insight
      ? `${insight.title}. ${insight.detail}`
      : `It is ${temp} (feels like ${feels}) in ${weather.city}. Dress for ${weather.conditionLabel.toLowerCase()}.`
  }

  if (q.includes('umbrella') || q.includes('rain') || q.includes('wet')) {
    const peakHour = weather.hourly.reduce(
      (best, h) => (h.precipitationChance > best.precipitationChance ? h : best),
      weather.hourly[0],
    )
    if (rain >= 50 || peakHour.precipitationChance >= 60) {
      return `Yes, carry an umbrella in ${weather.city}. Current chance is ${rain}%, peaking around ${peakHour.precipitationChance}% near ${peakHour.time}.`
    }
    return `Likely not needed right now — rain chance is ${rain}% (highest in the next 24h is ${peakHour.precipitationChance}% near ${peakHour.time}).`
  }

  if (q.includes('run') || q.includes('walk') || q.includes('outdoor') || q.includes('workout')) {
    if (weather.atmosphere === 'stormy') {
      return `Better to stay indoors right now due to thunderstorms in ${weather.city}. Gusts are reaching ${formatWind(weather.metrics.gustSpeedKmh, unit)}.`
    }
    if (weather.airQuality.aqi > 100) {
      return `Consider a lighter or indoor workout — US AQI is currently ${weather.airQuality.aqi} (${weather.airQuality.category}).`
    }
    return `Conditions look good for going outside in ${weather.city}: ${temp}, ${weather.conditionLabel.toLowerCase()}, ${formatWind(weather.metrics.windSpeedKmh, unit)} wind, and ${weather.airQuality.category.toLowerCase()} air quality (${weather.airQuality.aqi} AQI).`
  }

  if (q.includes('air') || q.includes('aqi') || q.includes('pollution')) {
    return `${weather.city} currently has a US AQI of ${weather.airQuality.aqi} (${weather.airQuality.category}), PM2.5 at ${weather.airQuality.pm25} µg/m³, and ozone at ${weather.airQuality.ozone} µg/m³. ${weather.airQuality.description}`
  }

  if (q.includes('uv') || q.includes('sun')) {
    return `UV Index is ${weather.metrics.uvIndex} (${weather.metrics.uvLabel}). Sunrise is ${weather.sunCycle.sunrise} and sunset is ${weather.sunCycle.sunset} (${weather.sunCycle.daylightDuration} of daylight).`
  }

  if (q.includes('wind') || q.includes('breeze')) {
    return `Winds are ${formatWind(weather.metrics.windSpeedKmh, unit)} from the ${weather.metrics.windDirection}, with gusts up to ${formatWind(weather.metrics.gustSpeedKmh, unit)}.`
  }

  return `${weather.city} is currently ${temp} (feels like ${feels}) with ${weather.conditionLabel.toLowerCase()}. High ${formatTemp(weather.highC, unit)} / Low ${formatTemp(weather.lowC, unit)}, ${rain}% rain chance, and ${weather.airQuality.aqi} US AQI.`
}

export const QUICK_PROMPTS = [
  'What should I wear?',
  'Do I need an umbrella?',
  'Good time for a run?',
  'How is the air quality?',
  'What about UV & sunset?',
]
