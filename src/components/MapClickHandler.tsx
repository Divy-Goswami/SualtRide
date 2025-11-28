import { useMapEvents } from 'react-leaflet'
import { useEffect } from 'react'

interface MapClickHandlerProps {
  onLocationSelect?: (lat: number, lng: number, address: string) => void
  enableLocationPicker?: boolean
}

export default function MapClickHandler({ onLocationSelect, enableLocationPicker }: MapClickHandlerProps) {
  const map = useMapEvents({
    click: async (e) => {
      if (!enableLocationPicker || !onLocationSelect) return

      const { lat, lng } = e.latlng

      // Reverse geocode to get address
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
        )
        const data = await response.json()
        const address = data.display_name || `${lat.toFixed(6)}, ${lng.toFixed(6)}`
        onLocationSelect(lat, lng, address)
      } catch (error) {
        console.error('Reverse geocoding error:', error)
        onLocationSelect(lat, lng, `${lat.toFixed(6)}, ${lng.toFixed(6)}`)
      }
    },
  })

  return null
}

