import { lazy, Suspense } from 'react'
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom'
import { AnimatePresence, MotionConfig } from 'framer-motion'
import { AppShell } from './components/layout/AppShell'
import { PageTransition } from './components/ui/PageTransition'
import { WeatherDashboardSkeleton } from './components/ui/Skeleton'
import { WeatherAssistantDrawer } from './components/weather/WeatherAssistantDrawer'
import { LocationsProvider } from './context/LocationsContext'
import { SettingsProvider } from './context/SettingsContext'
import { useLocations } from './hooks/useLocations'
import { useSettings } from './hooks/useSettings'
import { useWeatherData } from './hooks/useWeatherData'
import { OverviewPage } from './pages/OverviewPage'

// Route-level code splitting keeps heavy chart/map bundles out of the initial load
const ForecastPage = lazy(() =>
  import('./pages/ForecastPage').then((m) => ({ default: m.ForecastPage })),
)
const WeatherMapPage = lazy(() =>
  import('./pages/WeatherMapPage').then((m) => ({ default: m.WeatherMapPage })),
)
const AirQualityPage = lazy(() =>
  import('./pages/AirQualityPage').then((m) => ({ default: m.AirQualityPage })),
)
const LocationsPage = lazy(() =>
  import('./pages/LocationsPage').then((m) => ({ default: m.LocationsPage })),
)
const SettingsPage = lazy(() =>
  import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage })),
)

function AppRoutes() {
  const location = useLocation()
  const { unit, toggleUnit, appearance, toggleAppearance, motionPreference } =
    useSettings()
  const { savedLocations, activeLocation, setActiveLocationId } = useLocations()

  const { weather, cachedWeatherById, loading, isRefreshing, error, refresh } =
    useWeatherData(activeLocation)

  const activeAtmosphere = weather?.atmosphere ?? 'cloudy'

  return (
    <MotionConfig
      reducedMotion={
        motionPreference === 'reduce'
          ? 'always'
          : motionPreference === 'full'
            ? 'never'
            : 'user'
      }
    >
      <AppShell
        atmosphere={activeAtmosphere}
        unit={unit}
        onToggleUnit={toggleUnit}
        appearance={appearance}
        onToggleAppearance={toggleAppearance}
      >
        <AnimatePresence mode="wait">
          <Suspense fallback={<WeatherDashboardSkeleton />}>
            <Routes location={location} key={location.pathname}>
              <Route
                path="/"
                element={
                  <PageTransition>
                    <OverviewPage
                      locations={savedLocations}
                      activeLocation={activeLocation}
                      onSelectLocation={setActiveLocationId}
                      weather={weather}
                      cachedWeatherById={cachedWeatherById}
                      loading={loading}
                      isRefreshing={isRefreshing}
                      error={error}
                      onRefresh={refresh}
                      unit={unit}
                    />
                  </PageTransition>
                }
              />
              <Route
                path="/forecast"
                element={
                  <PageTransition>
                    <ForecastPage
                      weather={weather}
                      loading={loading}
                      error={error}
                      onRefresh={refresh}
                      unit={unit}
                      appearance={appearance}
                    />
                  </PageTransition>
                }
              />
              <Route
                path="/map"
                element={
                  <PageTransition>
                    <WeatherMapPage
                      locations={savedLocations}
                      activeLocation={activeLocation}
                      onSelectLocation={setActiveLocationId}
                      cachedWeatherById={cachedWeatherById}
                      unit={unit}
                      appearance={appearance}
                    />
                  </PageTransition>
                }
              />
              <Route
                path="/air-quality"
                element={
                  <PageTransition>
                    <AirQualityPage
                      location={activeLocation}
                      appearance={appearance}
                    />
                  </PageTransition>
                }
              />
              <Route
                path="/locations"
                element={
                  <PageTransition>
                    <LocationsPage
                      cachedWeatherById={cachedWeatherById}
                      unit={unit}
                    />
                  </PageTransition>
                }
              />
              <Route
                path="/settings"
                element={
                  <PageTransition>
                    <SettingsPage />
                  </PageTransition>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </AnimatePresence>

        <WeatherAssistantDrawer weather={weather} unit={unit} />
      </AppShell>
    </MotionConfig>
  )
}

export function App() {
  return (
    <SettingsProvider>
      <LocationsProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </LocationsProvider>
    </SettingsProvider>
  )
}

export default App
