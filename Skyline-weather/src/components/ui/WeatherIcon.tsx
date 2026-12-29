import {
  Cloud,
  CloudLightning,
  CloudRain,
  CloudSnow,
  Moon,
  Sun,
} from 'lucide-react'
import type { WeatherAtmosphere } from '../../types/weather'

interface WeatherIconProps {
  atmosphere: WeatherAtmosphere
  className?: string
  strokeWidth?: number
}

export function WeatherIcon({
  atmosphere,
  className = 'h-5 w-5',
  strokeWidth = 1.75,
}: WeatherIconProps) {
  switch (atmosphere) {
    case 'sunny':
      return <Sun className={`text-amber-300 ${className}`} strokeWidth={strokeWidth} aria-hidden="true" />
    case 'cloudy':
      return <Cloud className={`text-sky-100 ${className}`} strokeWidth={strokeWidth} aria-hidden="true" />
    case 'rainy':
      return <CloudRain className={`text-sky-300 ${className}`} strokeWidth={strokeWidth} aria-hidden="true" />
    case 'stormy':
      return <CloudLightning className={`text-violet-300 ${className}`} strokeWidth={strokeWidth} aria-hidden="true" />
    case 'night':
      return <Moon className={`text-indigo-200 ${className}`} strokeWidth={strokeWidth} aria-hidden="true" />
    case 'snowy':
      return <CloudSnow className={`text-cyan-100 ${className}`} strokeWidth={strokeWidth} aria-hidden="true" />
  }
}
