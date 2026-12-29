import { useEffect, useMemo, useState, type ReactNode } from 'react'
import type { AppearanceMode, TemperatureUnit } from '../types/weather'
import {
  SettingsContext,
  type MotionPreference,
  type SettingsContextValue,
} from './settingsStore'

interface StoredPreferences {
  unit: TemperatureUnit
  appearance: AppearanceMode
  motionPreference: MotionPreference
}

const STORAGE_KEY = 'skyline-weather:preferences:v1'

const DEFAULT_PREFERENCES: StoredPreferences = {
  unit: 'C',
  appearance: 'dark',
  motionPreference: 'system',
}

function loadPreferences(): StoredPreferences {
  if (typeof window === 'undefined') return DEFAULT_PREFERENCES
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_PREFERENCES
    const parsed = JSON.parse(raw) as Partial<StoredPreferences>
    return {
      unit: parsed.unit === 'F' ? 'F' : 'C',
      appearance: parsed.appearance === 'light' ? 'light' : 'dark',
      motionPreference:
        parsed.motionPreference === 'reduce' || parsed.motionPreference === 'full'
          ? parsed.motionPreference
          : 'system',
    }
  } catch {
    return DEFAULT_PREFERENCES
  }
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<StoredPreferences>(loadPreferences)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs))
    } catch {
      // Ignore storage quota or privacy-mode errors gracefully
    }
  }, [prefs])

  useEffect(() => {
    document.documentElement.dataset.appearance = prefs.appearance
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) {
      meta.setAttribute('content', prefs.appearance === 'light' ? '#b8cde0' : '#0b1526')
    }
  }, [prefs.appearance])

  const value = useMemo<SettingsContextValue>(
    () => ({
      unit: prefs.unit,
      setUnit: (unit) => setPrefs((p) => ({ ...p, unit })),
      toggleUnit: () => setPrefs((p) => ({ ...p, unit: p.unit === 'C' ? 'F' : 'C' })),
      appearance: prefs.appearance,
      setAppearance: (appearance) => setPrefs((p) => ({ ...p, appearance })),
      toggleAppearance: () =>
        setPrefs((p) => ({
          ...p,
          appearance: p.appearance === 'dark' ? 'light' : 'dark',
        })),
      motionPreference: prefs.motionPreference,
      setMotionPreference: (motionPreference) =>
        setPrefs((p) => ({ ...p, motionPreference })),
      resetPreferences: () => setPrefs(DEFAULT_PREFERENCES),
    }),
    [prefs],
  )

  return (
    <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
  )
}
