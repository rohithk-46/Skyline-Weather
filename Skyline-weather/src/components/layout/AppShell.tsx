import type { ReactNode } from 'react'
import type {
  AppearanceMode,
  TemperatureUnit,
  WeatherAtmosphere,
} from '../../types/weather'
import { DynamicBackground } from '../weather/DynamicBackground'
import { MobileBottomNav, MobileTopBar } from './MobileNav'
import { Sidebar } from './Sidebar'

interface AppShellProps {
  children: ReactNode
  atmosphere: WeatherAtmosphere
  unit: TemperatureUnit
  onToggleUnit: () => void
  appearance: AppearanceMode
  onToggleAppearance: () => void
}

export function AppShell({
  children,
  atmosphere,
  unit,
  onToggleUnit,
  appearance,
  onToggleAppearance,
}: AppShellProps) {
  return (
    <div
      data-appearance={appearance}
      className="relative min-h-screen w-full text-[var(--text-primary)] transition-colors duration-500"
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:border focus:border-[var(--glass-border-strong)] focus:bg-[var(--glass-active-pill)] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-[var(--text-primary)] focus:backdrop-blur-md"
      >
        Skip to content
      </a>

      <DynamicBackground atmosphere={atmosphere} appearance={appearance} />

      <div className="mx-auto flex max-w-[1440px] gap-5 px-3.5 pt-3.5 pb-24 sm:px-5 sm:pt-5 lg:pb-8">
        <Sidebar
          unit={unit}
          onToggleUnit={onToggleUnit}
          appearance={appearance}
          onToggleAppearance={onToggleAppearance}
        />

        <main id="main-content" className="min-w-0 flex-1">
          <MobileTopBar
            unit={unit}
            onToggleUnit={onToggleUnit}
            appearance={appearance}
            onToggleAppearance={onToggleAppearance}
          />
          {children}
        </main>
      </div>

      <MobileBottomNav />
    </div>
  )
}
