import { motion } from 'framer-motion'
import { NavLink } from 'react-router-dom'
import {
  CalendarDays,
  CloudSun,
  LayoutGrid,
  Map,
  MapPin,
  Moon,
  Settings,
  Sun,
  Wind,
} from 'lucide-react'
import { NAV_ITEMS } from '../../data/navigation'
import type {
  AppearanceMode,
  NavItemConfig,
  TemperatureUnit,
} from '../../types/weather'

interface SidebarProps {
  unit: TemperatureUnit
  onToggleUnit: () => void
  appearance: AppearanceMode
  onToggleAppearance: () => void
}

function NavIcon({ name, className }: { name: NavItemConfig['iconName']; className?: string }) {
  switch (name) {
    case 'layout-grid':
      return <LayoutGrid className={className} aria-hidden="true" />
    case 'calendar-days':
      return <CalendarDays className={className} aria-hidden="true" />
    case 'map':
      return <Map className={className} aria-hidden="true" />
    case 'wind':
      return <Wind className={className} aria-hidden="true" />
    case 'map-pin':
      return <MapPin className={className} aria-hidden="true" />
    case 'settings':
      return <Settings className={className} aria-hidden="true" />
  }
}

export function Sidebar({
  unit,
  onToggleUnit,
  appearance,
  onToggleAppearance,
}: SidebarProps) {
  return (
    <aside
      className="liquid-glass-elevated liquid-glass-sheen sticky top-5 hidden h-[calc(100vh-2.5rem)] w-[248px] shrink-0 flex-col justify-between rounded-[30px] p-5 lg:flex"
      aria-label="Primary Navigation"
    >
      <div>
        {/* Brand */}
        <div className="mb-8 flex items-center gap-3 px-1">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[var(--glass-border)] bg-gradient-to-br from-sky-300/40 to-amber-200/25 shadow-[inset_0_1px_0_var(--glass-highlight)]">
            <CloudSun className="h-5 w-5 text-white light:text-sky-900" strokeWidth={1.9} aria-hidden="true" />
          </div>
          <div className="leading-tight">
            <p className="text-[15px] font-semibold tracking-tight text-[var(--text-primary)]">
              Skyline
            </p>
            <p className="text-[11px] font-medium tracking-wide text-[var(--text-tertiary)]">
              Weather Studio
            </p>
          </div>
        </div>

        {/* Navigation Links with shared animated glass pill */}
        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `relative flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
                  isActive
                    ? 'text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--glass-bg-subtle)] hover:text-[var(--text-primary)]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="sidebar-active-pill"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                      className="glass-pill-active absolute inset-0 rounded-2xl"
                      aria-hidden="true"
                    />
                  )}
                  <NavIcon name={item.iconName} className="relative z-10 h-[18px] w-[18px] shrink-0" />
                  <span className="relative z-10">{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Bottom controls & tagline */}
      <div className="space-y-3 border-t border-[var(--hairline)] pt-4">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onToggleUnit}
            className="flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-[var(--glass-border-subtle)] bg-[var(--glass-bg-subtle)] px-2.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--glass-border)] hover:bg-[var(--glass-bg-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            aria-label={`Switch temperature unit to ${unit === 'C' ? 'Fahrenheit' : 'Celsius'}`}
          >
            <span className={unit === 'C' ? 'opacity-100' : 'opacity-45'}>°C</span>
            <span className="opacity-35">/</span>
            <span className={unit === 'F' ? 'opacity-100' : 'opacity-45'}>°F</span>
          </button>

          <button
            type="button"
            onClick={onToggleAppearance}
            className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[var(--glass-border-subtle)] bg-[var(--glass-bg-subtle)] px-2.5 py-2 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--glass-border)] hover:bg-[var(--glass-bg-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            aria-label={`Switch to ${appearance === 'dark' ? 'light' : 'dark'} appearance`}
          >
            {appearance === 'dark' ? (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-indigo-700" aria-hidden="true" />
                <span>Dark</span>
              </>
            )}
          </button>
        </div>

        <p className="px-1 text-[11px] leading-snug text-[var(--text-tertiary)]">
          See Beyond the Forecast.
        </p>
      </div>
    </aside>
  )
}
