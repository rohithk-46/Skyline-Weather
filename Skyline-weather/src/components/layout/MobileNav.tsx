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

interface MobileNavProps {
  unit: TemperatureUnit
  onToggleUnit: () => void
  appearance: AppearanceMode
  onToggleAppearance: () => void
}

function MobileIcon({ name, className }: { name: NavItemConfig['iconName']; className?: string }) {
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

export function MobileTopBar({
  unit,
  onToggleUnit,
  appearance,
  onToggleAppearance,
}: MobileNavProps) {
  return (
    <header className="liquid-glass mb-4 flex items-center justify-between rounded-2xl px-3.5 py-2.5 lg:hidden">
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--glass-border)] bg-[var(--glass-bg-subtle)]">
          <CloudSun className="h-4 w-4 text-white light:text-sky-900" aria-hidden="true" />
        </div>
        <span className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
          Skyline Weather
        </span>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onToggleUnit}
          className="cursor-pointer rounded-xl border border-[var(--glass-border-subtle)] bg-[var(--glass-bg-subtle)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition hover:bg-[var(--glass-bg-hover)]"
          aria-label="Toggle temperature unit"
        >
          °{unit}
        </button>
        <button
          type="button"
          onClick={onToggleAppearance}
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-[var(--glass-border-subtle)] bg-[var(--glass-bg-subtle)] text-[var(--text-primary)] transition hover:bg-[var(--glass-bg-hover)]"
          aria-label="Toggle appearance"
        >
          {appearance === 'dark' ? (
            <Sun className="h-4 w-4 text-amber-300" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4 text-indigo-700" aria-hidden="true" />
          )}
        </button>
      </div>
    </header>
  )
}

export function MobileBottomNav() {
  return (
    <nav
      className="liquid-glass-elevated fixed inset-x-3 bottom-3 z-30 flex items-center justify-around rounded-[24px] px-1.5 py-2 lg:hidden"
      aria-label="Mobile Navigation"
    >
      {NAV_ITEMS.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          end={item.path === '/'}
          className={({ isActive }) =>
            `relative flex flex-col items-center gap-0.5 rounded-2xl px-2.5 py-1.5 text-[10px] font-medium transition-colors ${
              isActive
                ? 'text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)]'
            }`
          }
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <motion.span
                  layoutId="mobile-active-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="glass-pill-active absolute inset-0 rounded-2xl"
                  aria-hidden="true"
                />
              )}
              <MobileIcon name={item.iconName} className="relative z-10 h-[17px] w-[17px]" />
              <span className="relative z-10">{item.shortLabel}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
