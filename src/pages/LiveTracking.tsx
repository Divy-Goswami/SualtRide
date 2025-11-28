import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { Navigation, MapPin, Clock } from 'lucide-react'
import Map from '../components/Map'
import { ridesAPI } from '../utils/api'
import { Ride } from '../types'

export default function LiveTracking() {
  const { id } = useParams<{ id: string }>()
  const [ride, setRide] = useState<Ride | null>(null)
  const [currentLocation, setCurrentLocation] = useState<[number, number] | null>(null)
  const [isTracking, setIsTracking] = useState(false)
  const [distance, setDistance] = useState<number | null>(null)

  useEffect(() => {
    if (id) {
      ridesAPI.getById(id).then(setRide).catch(console.error)
    }
  }, [id])

  useEffect(() => {
    if (!isTracking) return

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const lat = position.coords.latitude
        const lng = position.coords.longitude
        setCurrentLocation([lat, lng])

        // Calculate distance to destination if we have coordinates
        if (ride?.destinationLat && ride.destinationLon) {
          const dist = calculateDistance(
            lat,
            lng,
            ride.destinationLat,
            ride.destinationLon
          )
          setDistance(dist)
        }
      },
      (error) => {
        console.error('Location tracking error:', error)
        alert('Unable to track location. Please enable location services.')
        setIsTracking(false)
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
  }, [isTracking, ride])

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371 // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180
    const dLon = (lon2 - lon1) * Math.PI / 180
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return R * c
  }

  if (!ride) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  const mapCenter = currentLocation || 
    (ride.originLat && ride.originLon ? [ride.originLat, ride.originLon] : [46.5066, -84.3445])

  const markers = []
  if (ride.originLat && ride.originLon) {
    markers.push({
      position: [ride.originLat, ride.originLon] as [number, number],
      label: 'Origin',
      popup: ride.origin
    })
  }
  if (ride.destinationLat && ride.destinationLon) {
    markers.push({
      position: [ride.destinationLat, ride.destinationLon] as [number, number],
      label: 'Destination',
      popup: ride.destination
    })
  }
  if (currentLocation) {
    markers.push({
      position: currentLocation,
      label: 'Your Location',
      popup: 'Your current location'
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Live Ride Tracking</h1>
          <p className="text-gray-600 mt-1">{ride.origin} → {ride.destination}</p>
        </div>
        <button
          onClick={() => setIsTracking(!isTracking)}
          className={`btn-primary inline-flex items-center ${isTracking ? 'bg-red-600 hover:bg-red-700' : ''}`}
        >
          <Navigation className="h-5 w-5 mr-2" />
          {isTracking ? 'Stop Tracking' : 'Start Tracking'}
        </button>
      </div>

      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div className="flex items-center gap-3">
            <MapPin className="h-5 w-5 text-primary-600" />
            <div>
              <div className="text-sm text-gray-600">Origin</div>
              <div className="font-semibold">{ride.origin}</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <MapPin className="h-5 w-5 text-green-600" />
            <div>
              <div className="text-sm text-gray-600">Destination</div>
              <div className="font-semibold">{ride.destination}</div>
            </div>
          </div>
          {distance !== null && (
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-yellow-600" />
              <div>
                <div className="text-sm text-gray-600">Distance Remaining</div>
                <div className="font-semibold">{distance.toFixed(1)} km</div>
              </div>
            </div>
          )}
        </div>

        <Map
          center={mapCenter}
          zoom={isTracking && currentLocation ? 14 : 12}
          markers={markers}
          showCurrentLocation={isTracking}
          height="500px"
        />

        {isTracking && currentLocation && (
          <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center gap-2 text-green-700">
              <div className="h-3 w-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="font-medium">Tracking active</span>
              <span className="text-sm text-green-600">
                ({currentLocation[0].toFixed(6)}, {currentLocation[1].toFixed(6)})
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

