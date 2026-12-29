import { AnimatePresence, motion } from 'framer-motion'
import type { AppearanceMode, WeatherAtmosphere } from '../../types/weather'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { useSettings } from '../../hooks/useSettings'

interface DynamicBackgroundProps {
  atmosphere: WeatherAtmosphere
  appearance: AppearanceMode
}

const DARK_GRADIENTS: Record<WeatherAtmosphere, string> = {
  sunny:
    'radial-gradient(circle at 78% 14%, rgba(255, 214, 128, 0.58) 0%, rgba(255, 152, 66, 0.24) 24%, transparent 56%), linear-gradient(155deg, #0d3a68 0%, #1b5c92 38%, #2e6fa1 68%, #1e3d62 100%)',
  cloudy:
    'radial-gradient(circle at 22% 18%, rgba(190, 214, 240, 0.3) 0%, transparent 48%), linear-gradient(160deg, #1b2d42 0%, #2b425b 42%, #3a526a 75%, #1f2f41 100%)',
  rainy:
    'radial-gradient(circle at 50% 0%, rgba(114, 152, 198, 0.24) 0%, transparent 52%), linear-gradient(165deg, #0d1a2c 0%, #172b44 45%, #1f354f 78%, #0e1928 100%)',
  stormy:
    'radial-gradient(circle at 65% 18%, rgba(132, 108, 224, 0.28) 0%, transparent 46%), linear-gradient(165deg, #090d1a 0%, #141a2e 45%, #1e233b 78%, #0a0d17 100%)',
  night:
    'radial-gradient(circle at 78% 18%, rgba(162, 190, 255, 0.26) 0%, transparent 42%), radial-gradient(circle at 20% 80%, rgba(56, 94, 168, 0.26) 0%, transparent 45%), linear-gradient(165deg, #050a18 0%, #0a1530 48%, #102042 82%, #070e20 100%)',
  snowy:
    'radial-gradient(circle at 70% 14%, rgba(226, 244, 255, 0.45) 0%, transparent 48%), linear-gradient(160deg, #27405d 0%, #3d5d7f 42%, #557898 76%, #2c435c 100%)',
}

const LIGHT_GRADIENTS: Record<WeatherAtmosphere, string> = {
  sunny:
    'radial-gradient(circle at 80% 15%, rgba(255, 224, 140, 0.72) 0%, rgba(255, 193, 102, 0.28) 28%, transparent 56%), linear-gradient(155deg, #64b5f6 0%, #90caf9 44%, #cfe9fc 80%, #f8e9d2 100%)',
  cloudy:
    'radial-gradient(circle at 28% 18%, rgba(255, 255, 255, 0.68) 0%, transparent 46%), linear-gradient(160deg, #b8cde0 0%, #cfdceb 48%, #dde7f0 100%)',
  rainy:
    'radial-gradient(circle at 50% 0%, rgba(154, 184, 214, 0.48) 0%, transparent 52%), linear-gradient(165deg, #8aa5c0 0%, #a5bcd1 48%, #c5d4e2 100%)',
  stormy:
    'radial-gradient(circle at 65% 15%, rgba(145, 132, 204, 0.34) 0%, transparent 48%), linear-gradient(165deg, #74839f 0%, #8e9cb8 50%, #b4bfd2 100%)',
  night:
    'radial-gradient(circle at 76% 18%, rgba(173, 194, 255, 0.5) 0%, transparent 45%), linear-gradient(165deg, #889ec7 0%, #a8bae0 52%, #ced9f0 100%)',
  snowy:
    'radial-gradient(circle at 74% 12%, rgba(255, 255, 255, 0.92) 0%, transparent 48%), linear-gradient(160deg, #c2daf0 0%, #dceaf6 48%, #f1f7fc 100%)',
}

const RAIN_DROPS_NEAR = Array.from({ length: 22 }, (_, i) => ({
  id: `near-${i}`,
  left: `${(i * 4.7) % 100}%`,
  delay: `${(i * 0.21) % 2.1}s`,
  duration: `${0.68 + (i % 4) * 0.11}s`,
  height: `${24 + (i % 4) * 10}px`,
}))

const RAIN_DROPS_FAR = Array.from({ length: 18 }, (_, i) => ({
  id: `far-${i}`,
  left: `${(i * 5.9 + 2) % 100}%`,
  delay: `${(i * 0.31) % 2.8}s`,
  duration: `${1.05 + (i % 4) * 0.16}s`,
  height: `${14 + (i % 3) * 6}px`,
}))

const SNOW_FLAKES = Array.from({ length: 32 }, (_, i) => ({
  id: i,
  left: `${(i * 3.3) % 100}%`,
  size: `${2.5 + (i % 5) * 1.4}px`,
  delay: `${(i * 0.41) % 6.5}s`,
  duration: `${6 + (i % 6) * 1.6}s`,
  opacity: i % 3 === 0 ? 0.9 : 0.55,
}))

const STARS = Array.from({ length: 42 }, (_, i) => ({
  id: i,
  left: `${(i * 17.3) % 98}%`,
  top: `${(i * 12.1) % 64}%`,
  size: `${1.2 + (i % 3) * 0.95}px`,
  delay: `${(i * 0.33) % 4.2}s`,
  duration: `${2.6 + (i % 4) * 1.1}s`,
}))

export function DynamicBackground({
  atmosphere,
  appearance,
}: DynamicBackgroundProps) {
  const systemReducedMotion = useReducedMotion()
  const { motionPreference } = useSettings()
  const prefersReducedMotion =
    motionPreference === 'reduce' ||
    (motionPreference === 'system' && systemReducedMotion)
  const gradientMap = appearance === 'light' ? LIGHT_GRADIENTS : DARK_GRADIENTS

  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      aria-hidden="true"
    >
      <AnimatePresence mode="sync">
        <motion.div
          key={`${appearance}-${atmosphere}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.85, ease: 'easeInOut' }}
          className="absolute inset-0"
          style={{ background: gradientMap[atmosphere] }}
        />
      </AnimatePresence>

      {/* Architectural horizon vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            appearance === 'light'
              ? 'radial-gradient(ellipse at 50% 110%, rgba(255,255,255,0.45) 0%, transparent 60%)'
              : 'radial-gradient(ellipse at 50% 112%, rgba(8,14,28,0.52) 0%, transparent 62%)',
        }}
      />

      {/* Sunny solar corona & subtle sunbeams */}
      {atmosphere === 'sunny' && (
        <>
          <div
            className="animate-sun-pulse absolute -top-28 right-[6%] h-[420px] w-[420px] rounded-full blur-3xl"
            style={{
              background:
                appearance === 'light'
                  ? 'radial-gradient(circle, rgba(255,232,158,0.78) 0%, rgba(255,193,92,0.24) 55%, transparent 76%)'
                  : 'radial-gradient(circle, rgba(255,212,120,0.45) 0%, rgba(255,152,66,0.18) 52%, transparent 76%)',
            }}
          />
          <div
            className="absolute -top-16 right-[14%] h-[280px] w-[280px] rounded-full blur-2xl"
            style={{
              background:
                'radial-gradient(circle, rgba(255,248,220,0.34) 0%, transparent 70%)',
            }}
          />
        </>
      )}

      {/* Drifting soft clouds */}
      {(atmosphere === 'cloudy' || atmosphere === 'rainy' || atmosphere === 'stormy') && (
        <>
          <div
            className="animate-cloud-drift absolute -left-24 top-[6%] h-64 w-[540px] rounded-full blur-[72px]"
            style={{
              background:
                atmosphere === 'stormy'
                  ? 'rgba(130, 138, 178, 0.18)'
                  : 'rgba(218, 232, 248, 0.18)',
            }}
          />
          <div
            className="animate-cloud-drift-slow absolute -right-28 top-[22%] h-72 w-[580px] rounded-full blur-[84px]"
            style={{
              background:
                atmosphere === 'stormy'
                  ? 'rgba(98, 92, 152, 0.2)'
                  : 'rgba(196, 218, 242, 0.16)',
            }}
          />
        </>
      )}

      {/* Dual-depth rain streaks */}
      {(atmosphere === 'rainy' || atmosphere === 'stormy') && !prefersReducedMotion && (
        <div className="absolute inset-0 overflow-hidden">
          {RAIN_DROPS_FAR.map((drop) => (
            <span
              key={drop.id}
              className="animate-rain-fall absolute top-0 w-px rounded-full bg-gradient-to-b from-transparent via-sky-200/25 to-sky-100/40"
              style={{
                left: drop.left,
                height: drop.height,
                animationDelay: drop.delay,
                animationDuration: drop.duration,
              }}
            />
          ))}
          {RAIN_DROPS_NEAR.map((drop) => (
            <span
              key={drop.id}
              className="animate-rain-fall absolute top-0 w-[1.25px] rounded-full bg-gradient-to-b from-transparent via-sky-200/48 to-sky-100/75"
              style={{
                left: drop.left,
                height: drop.height,
                animationDelay: drop.delay,
                animationDuration: drop.duration,
              }}
            />
          ))}
        </div>
      )}

      {/* Subtle lightning atmospheric flash */}
      {atmosphere === 'stormy' && !prefersReducedMotion && (
        <div
          className="animate-lightning-flash absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 64% 18%, rgba(226, 224, 255, 0.52) 0%, transparent 58%)',
          }}
        />
      )}

      {/* Night stars & luminous moon halo */}
      {atmosphere === 'night' && (
        <>
          <div
            className="absolute right-[10%] top-[8%] h-44 w-44 rounded-full blur-2xl"
            style={{
              background:
                'radial-gradient(circle, rgba(214, 228, 255, 0.36) 0%, rgba(128, 162, 232, 0.14) 56%, transparent 74%)',
            }}
          />
          <div
            className="absolute right-[13%] top-[10.5%] h-14 w-14 rounded-full opacity-75"
            style={{
              boxShadow: 'inset -10px -4px 0 0 rgba(235, 243, 255, 0.92)',
              filter: 'drop-shadow(0 0 18px rgba(196, 218, 255, 0.55))',
            }}
          />
          {STARS.map((star) => (
            <span
              key={star.id}
              className="animate-star-twinkle absolute rounded-full bg-white"
              style={{
                left: star.left,
                top: star.top,
                width: star.size,
                height: star.size,
                opacity: 0.65,
                animationDelay: star.delay,
                animationDuration: star.duration,
              }}
            />
          ))}
        </>
      )}

      {/* Layered gentle snowfall */}
      {atmosphere === 'snowy' && !prefersReducedMotion && (
        <div className="absolute inset-0 overflow-hidden">
          {SNOW_FLAKES.map((flake) => (
            <span
              key={flake.id}
              className="animate-snow-fall absolute top-0 rounded-full bg-white blur-[0.5px]"
              style={{
                left: flake.left,
                width: flake.size,
                height: flake.size,
                opacity: flake.opacity,
                animationDelay: flake.delay,
                animationDuration: flake.duration,
              }}
            />
          ))}
        </div>
      )}
    </div>
  )
}
