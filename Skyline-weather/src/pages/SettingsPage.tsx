import { useState } from 'react'
import {
  Moon,
  RotateCcw,
  Sparkles,
  Sun,
  Thermometer,
  Wind,
} from 'lucide-react'
import { GlassBadge } from '../components/ui/GlassBadge'
import { GlassButton } from '../components/ui/GlassButton'
import { GlassModal } from '../components/ui/GlassModal'
import { GlassPanel } from '../components/ui/GlassPanel'
import { SegmentedControl } from '../components/ui/SegmentedControl'
import { StateBanner } from '../components/ui/StateBanner'
import type { MotionPreference } from '../context/settingsStore'
import { useSettings } from '../hooks/useSettings'
import type { AppearanceMode, TemperatureUnit } from '../types/weather'

export function SettingsPage() {
  const {
    unit,
    setUnit,
    appearance,
    setAppearance,
    motionPreference,
    setMotionPreference,
    resetPreferences,
  } = useSettings()

  const [resetModalOpen, setResetModalOpen] = useState(false)

  return (
    <div className="space-y-5 md:space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-light tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Settings &amp; Appearance
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Preferences are saved automatically to your browser.
          </p>
        </div>
        <GlassBadge tone="success">Live · Open-Meteo</GlassBadge>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Units */}
        <GlassPanel variant="default" padding="md" className="space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-2xl border border-[var(--glass-border-subtle)] bg-[var(--glass-bg-subtle)]">
                <Thermometer className="h-4 w-4 text-[var(--accent-warm)]" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  Measurement Units
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Applies to temperatures, wind speed, and visibility.
                </p>
              </div>
            </div>
            <GlassBadge tone="info">{unit === 'C' ? 'Metric' : 'Imperial'}</GlassBadge>
          </div>

          <SegmentedControl<TemperatureUnit>
            layoutId="settings-unit-control"
            ariaLabel="Temperature unit"
            fullWidth
            value={unit}
            onChange={setUnit}
            options={[
              { value: 'C', label: 'Celsius (°C · km/h)' },
              { value: 'F', label: 'Fahrenheit (°F · mph)' },
            ]}
          />
        </GlassPanel>

        {/* Appearance */}
        <GlassPanel variant="default" padding="md" className="space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-2xl border border-[var(--glass-border-subtle)] bg-[var(--glass-bg-subtle)]">
                {appearance === 'dark' ? (
                  <Moon className="h-4 w-4 text-indigo-200" aria-hidden="true" />
                ) : (
                  <Sun className="h-4 w-4 text-amber-600" aria-hidden="true" />
                )}
              </span>
              <div>
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  Liquid Glass Theme
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Tune surface contrast for day or night viewing.
                </p>
              </div>
            </div>
            <GlassBadge tone="neutral">{appearance === 'dark' ? 'Dark' : 'Light'}</GlassBadge>
          </div>

          <SegmentedControl<AppearanceMode>
            layoutId="settings-appearance-control"
            ariaLabel="Appearance mode"
            fullWidth
            value={appearance}
            onChange={setAppearance}
            options={[
              {
                value: 'dark',
                label: 'Dark Glass',
                icon: <Moon className="h-3.5 w-3.5" aria-hidden="true" />,
              },
              {
                value: 'light',
                label: 'Light Glass',
                icon: <Sun className="h-3.5 w-3.5" aria-hidden="true" />,
              },
            ]}
          />
        </GlassPanel>

        {/* Motion & Accessibility */}
        <GlassPanel variant="default" padding="md" className="space-y-4 lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-2xl border border-[var(--glass-border-subtle)] bg-[var(--glass-bg-subtle)]">
                <Wind className="h-4 w-4 text-[var(--accent-precip)]" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  Atmospheric Motion
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Control animated rain, snow, lightning, and route transitions. Respects your OS reduced-motion setting by default.
                </p>
              </div>
            </div>
            <GlassBadge tone="success">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Accessible
            </GlassBadge>
          </div>

          <SegmentedControl<MotionPreference>
            layoutId="settings-motion-control"
            ariaLabel="Motion preference"
            value={motionPreference}
            onChange={setMotionPreference}
            options={[
              { value: 'system', label: 'System Default' },
              { value: 'reduce', label: 'Reduced Motion' },
              { value: 'full', label: 'Full Atmosphere' },
            ]}
          />
        </GlassPanel>
      </div>

      <StateBanner
        tone="info"
        title="Weather notifications & preferences"
        description="Live weather readings are powered by Open-Meteo. Custom weather alert thresholds and additional preferences will follow in later milestones."
        actionLabel="Reset defaults"
        onAction={() => setResetModalOpen(true)}
      />

      <GlassModal
        open={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        title="Reset preferences?"
        subtitle="This restores Celsius, Dark Glass, and System Default motion."
      >
        <div className="flex items-center justify-end gap-2.5 pt-2">
          <GlassButton variant="ghost" size="sm" onClick={() => setResetModalOpen(false)}>
            Cancel
          </GlassButton>
          <GlassButton
            variant="primary"
            size="sm"
            onClick={() => {
              resetPreferences()
              setResetModalOpen(false)
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Restore Defaults
          </GlassButton>
        </div>
      </GlassModal>
    </div>
  )
}
