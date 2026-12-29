import { useContext } from 'react'
import {
  LocationsContext,
  type LocationsContextValue,
} from '../context/locationsStore'

export function useLocations(): LocationsContextValue {
  const context = useContext(LocationsContext)
  if (!context) {
    throw new Error('useLocations must be used within a LocationsProvider')
  }
  return context
}
