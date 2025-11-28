import { useEffect, useRef, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { MapPin, Navigation } from 'lucide-react'
import MapClickHandler from './MapClickHandler'

// Fix for default marker icons in React-Leaflet
import icon from 'leaflet/dist/images/marker-icon.png?url'
import iconShadow from 'leaflet/dist/images/marker-shadow.png?url'

const DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
})

L.Marker.prototype.options.icon = DefaultIcon

interface MapProps {
  center?: [number, number]
  zoom?: number
  markers?: Array<{
    position: [number, number]
    label?: string
    popup?: string
  }>
  onLocationSelect?: (lat: number, lng: number, address: string) => void
  enableLocationPicker?: boolean
  height?: string
  showCurrentLocation?: boolean
}

// Component to handle map center updates
function MapCenter({ center }: { center: [number, number] }) {
  const map = useMap()
  useEffect(() => {
    map.setView(center, map.getZoom())
  }, [center, map])
  return null
}

// Component to track user location
function LocationTracker({ onLocationFound, showMarker }: { 
  onLocationFound?: (lat: number, lng: number) => void
  showMarker?: boolean 
}) {
  const map = useMap()
  const [position, setPosition] = useState<[number, number] | null>(null)
  const markerRef = useRef<L.Marker | null>(null)

  useEffect(() => {
    if (navigator.geolocation) {
      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          const lat = position.coords.latitude
          const lng = position.coords.longitude
          const newPos: [number, number] = [lat, lng]
          setPosition(newPos)
          if (onLocationFound) {
            onLocationFound(lat, lng)
          }
          if (showMarker && markerRef.current) {
            markerRef.current.setLatLng(newPos)
          }
        },
        (error) => {
          console.error('Error getting location:', error)
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }
      )

      return () => {
        navigator.geolocation.clearWatch(watchId)
      }
    }
  }, [onLocationFound, showMarker])

  if (showMarker && position) {
    const icon = L.icon({
      iconUrl: 'data:image/svg+xml;base64,' + btoa(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#3b82f6" width="32" height="32">
          <circle cx="12" cy="12" r="10" fill="#3b82f6" opacity="0.3"/>
          <circle cx="12" cy="12" r="4" fill="#3b82f6"/>
        </svg>
      `),
      iconSize: [32, 32],
      iconAnchor: [16, 16]
    })

    return <Marker position={position} icon={icon} ref={markerRef} />
  }

  return null
}

export default function Map({
  center = [46.5066, -84.3445], // Sault Ste. Marie default
  zoom = 13,
  markers = [],
  onLocationSelect,
  enableLocationPicker = false,
  height = '400px',
  showCurrentLocation = false
}: MapProps) {
  const [currentLocation, setCurrentLocation] = useState<[number, number] | null>(null)
  const [clickedPosition, setClickedPosition] = useState<[number, number] | null>(null)
  const mapRef = useRef<L.Map | null>(null)


  const handleGetCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude
          const lng = position.coords.longitude
          const newCenter: [number, number] = [lat, lng]
          setCurrentLocation(newCenter)
          if (mapRef.current) {
            mapRef.current.setView(newCenter, 15)
          }
          if (onLocationSelect) {
            onLocationSelect(lat, lng, `${lat.toFixed(6)}, ${lng.toFixed(6)}`)
          }
        },
        (error) => {
          alert('Unable to get your location. Please enable location services.')
          console.error('Geolocation error:', error)
        },
        { enableHighAccuracy: true }
      )
    } else {
      alert('Geolocation is not supported by your browser')
    }
  }

  return (
    <div className="relative" style={{ height }}>
      <MapContainer
        center={center}
        zoom={zoom}
        style={{ height: '100%', width: '100%' }}
        whenCreated={(map) => {
          mapRef.current = map
        }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Map click handler */}
        <MapClickHandler
          enableLocationPicker={enableLocationPicker}
          onLocationSelect={(lat, lng, address) => {
            setClickedPosition([lat, lng])
            if (onLocationSelect) {
              onLocationSelect(lat, lng, address)
            }
          }}
        />

        {/* Update map center if prop changes */}
        {currentLocation && <MapCenter center={currentLocation} />}

        {/* Show current location tracker */}
        {showCurrentLocation && (
          <LocationTracker 
            onLocationFound={(lat, lng) => setCurrentLocation([lat, lng])}
            showMarker={true}
          />
        )}

        {/* Custom markers */}
        {markers.map((marker, index) => (
          <Marker key={index} position={marker.position}>
            {marker.popup && <Popup>{marker.popup}</Popup>}
          </Marker>
        ))}

        {/* Clicked position marker */}
        {clickedPosition && enableLocationPicker && (
          <Marker position={clickedPosition}>
            <Popup>Selected Location</Popup>
          </Marker>
        )}
      </MapContainer>

      {/* Current location button */}
      {enableLocationPicker && (
        <button
          onClick={handleGetCurrentLocation}
          className="absolute top-4 right-4 z-[1000] bg-white p-3 rounded-lg shadow-lg hover:bg-gray-50 transition-colors border border-gray-200"
          title="Get my current location"
        >
          <Navigation className="h-5 w-5 text-primary-600" />
        </button>
      )}

      {/* Instructions */}
      {enableLocationPicker && (
        <div className="absolute bottom-4 left-4 right-4 z-[1000] bg-primary-600 text-white px-4 py-2 rounded-lg shadow-lg text-sm">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            <span>Click on the map to select a location, or use the button to get your current location</span>
          </div>
        </div>
      )}
    </div>
  )
}

