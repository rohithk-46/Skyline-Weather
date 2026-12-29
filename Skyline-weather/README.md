# Skyline Weather

> **See Beyond the Forecast.**

A modern, responsive weather web application built with **React**, **TypeScript**, **Vite**, and **Tailwind CSS**, featuring a **Dynamic Liquid Glass** interface powered by live **Open-Meteo** weather and air quality data.

## Highlights

- **Dynamic Liquid Glass UI** — Layered translucent surfaces, specular borders, dark & light glass themes, and responsive desktop sidebar + mobile floating navigation.
- **Atmospheric Environments** — Live sky conditions automatically transition between `sunny`, `cloudy`, `rainy` (dual-depth rain streaks), `stormy` (subtle lightning flashes), `night` (twinkling stars & crescent moon), and `snowy`, while respecting `prefers-reduced-motion` and explicit motion settings.
- **Live Weather Overview (`/`)** — Current temperature, condition summary, feels like, high/low, 24-hour outlook strip, 7-day range list, sun-cycle arc, air quality card, and key metrics (UV, Wind, Humidity, Precipitation, Visibility, Pressure trend).
- **Extended Forecast (`/forecast`)** — Interactive **Recharts** 24-hour temperature, precipitation probability, and wind curves plus expandable 7-day detailed rows.
- **Interactive Weather Map & Radar (`/map`)** — **Leaflet** map with Dark/Light/Street base layers, live **RainViewer** precipitation radar overlay, and clickable saved-city markers.
- **Air Quality & UV (`/air-quality`)** — Live US & European AQI, UV exposure guidance, 24-hour AQI/UV Recharts trends, and pollutant breakdown (`PM2.5`, `PM10`, `O₃`, `NO₂`, `SO₂`, `CO`, `Dust`).
- **Locations & Geolocation (`/locations`)** — Debounced global city search via **Open-Meteo Geocoding**, browser GPS detection, and persistent favorite/pinned cities in `localStorage`.
- **Smart Weather Assistant (`Ask Skyline`)** — Floating Liquid Glass drawer delivering instant clothing, commute, UV, and air quality recommendations grounded strictly in live Open-Meteo readings. Structured cleanly for future LLM integration.
- **Accessible Preferences (`/settings`)** — Persistent `°C`/`°F` (metric/imperial), Dark/Light Glass theme, and atmospheric motion mode with restore-defaults confirmation modal.

## Tech Stack

- **Framework**: React 19, TypeScript, Vite 8
- **Styling**: Tailwind CSS v4 + custom Liquid Glass CSS tokens
- **Motion & Icons**: Framer Motion, Lucide React
- **Routing**: React Router DOM (with route-level `React.lazy` code splitting)
- **Charts & Maps**: Recharts, Leaflet
- **APIs (no keys required)**:
  - [Open-Meteo Forecast API](https://open-meteo.com/)
  - [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api)
  - [Open-Meteo Air Quality API](https://open-meteo.com/en/docs/air-quality-api)
  - [RainViewer Weather Maps API](https://www.rainviewer.com/api.html) (optional radar overlay)

## Getting Started

```bash
cd Skyline-weather
npm install
npm run dev
```

### Scripts

```bash
npm run dev      # Start local Vite dev server
npm run build    # Type-check (tsc -b) and build production bundle
npm run preview  # Preview the production build locally
npm run lint     # Run oxlint static analysis
```

## Project Structure

```text
src/
├── components/
│   ├── layout/      # AppShell, Sidebar, MobileNav
│   ├── ui/          # GlassPanel, GlassButton, SegmentedControl, GlassBadge, GlassModal, Skeleton, StateBanner
│   └── weather/     # DynamicBackground, CurrentHero, HourlyStrip, DailyForecastList, MetricGrid, SunCycleCard, AirQualityCard, WeatherAssistantDrawer
├── context/         # SettingsContext, LocationsContext (+ store definitions)
├── data/            # Navigation config & coordinate-only default city presets
├── hooks/           # useWeatherData, useAirQuality, useGeolocation, useLocations, useSettings, useReducedMotion
├── pages/           # OverviewPage, ForecastPage, WeatherMapPage, AirQualityPage, LocationsPage, SettingsPage
├── services/        # weatherService, geocodingService, airQualityService
├── types/           # Domain TypeScript interfaces
└── utils/           # format, weatherCodes, recommendations
```

## Privacy & Security

No API keys or secrets are stored in frontend code. All weather, geocoding, and air quality requests go directly to public Open-Meteo endpoints, and user preferences/saved cities stay locally in your browser's `localStorage`.

## License

Built as a portfolio project.
