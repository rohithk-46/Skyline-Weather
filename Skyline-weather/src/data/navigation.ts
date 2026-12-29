import type { NavItemConfig } from '../types/weather'

export const NAV_ITEMS: NavItemConfig[] = [
  { path: '/', label: 'Overview', shortLabel: 'Home', iconName: 'layout-grid' },
  { path: '/forecast', label: 'Forecast', shortLabel: 'Forecast', iconName: 'calendar-days' },
  { path: '/map', label: 'Weather Map', shortLabel: 'Map', iconName: 'map' },
  { path: '/air-quality', label: 'Air Quality', shortLabel: 'Air', iconName: 'wind' },
  { path: '/locations', label: 'Locations', shortLabel: 'Cities', iconName: 'map-pin' },
  { path: '/settings', label: 'Settings', shortLabel: 'Settings', iconName: 'settings' },
]
