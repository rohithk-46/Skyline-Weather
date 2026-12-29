import { createContext } from 'react'
import type { AppearanceMode, TemperatureUnit } from '../types/weather'

export type MotionPreference = 'system' | 'reduce' | 'full'

export interface SettingsContextValue {
  unit: TemperatureUnit
  setUnit: (unit: TemperatureUnit) => void
  toggleUnit: () => void
  appearance: AppearanceMode
  setAppearance: (appearance: AppearanceMode) => void
  toggleAppearance: () => void
  motionPreference: MotionPreference
  setMotionPreference: (mode: MotionPreference) => void
  resetPreferences: () => void
}

export const SettingsContext = createContext<SettingsContextValue | null>(null)
