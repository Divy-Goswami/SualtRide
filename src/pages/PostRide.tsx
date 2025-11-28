import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MapPin, Calendar, Clock, DollarSign, Users, Car as CarIcon } from 'lucide-react'
import { ridesAPI } from '../utils/api'
import Map from '../components/Map'

export default function PostRide() {
  const navigate = useNavigate()
  const [user] = useState(() => {
    const userStr = localStorage.getItem('saultride_user')
    return userStr ? JSON.parse(userStr) : null
  })

  const [formData, setFormData] = useState({
    origin: '',
    destination: '',
    originLat: undefined as number | undefined,
    originLon: undefined as number | undefined,
    destinationLat: undefined as number | undefined,
    destinationLon: undefined as number | undefined,
    date: '',
    time: '',
    availableSeats: '1',
    price: '',
    description: '',
    vehicle: '',
    isSmokingAllowed: false,
    isPetFriendly: false,
  })
  const [mapMode, setMapMode] = useState<'origin' | 'destination' | null>(null)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const value = e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value
    setFormData({
      ...formData,
      [e.target.name]: value,
    })
  }

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await ridesAPI.create({
        origin: formData.origin,
        destination: formData.destination,
        originLat: formData.originLat,
        originLon: formData.originLon,
        destinationLat: formData.destinationLat,
        destinationLon: formData.destinationLon,
        date: formData.date,
        time: formData.time,
        availableSeats: parseInt(formData.availableSeats),
        price: parseFloat(formData.price),
        description: formData.description,
        vehicle: formData.vehicle,
        isSmokingAllowed: formData.isSmokingAllowed,
        isPetFriendly: formData.isPetFriendly,
      })
      navigate('/dashboard')
    } catch (err: any) {
      setError(err.message || 'Failed to create ride. Please try again.')
      setLoading(false)
    }
  }

  const popularLocations = [
    'Sault Ste. Marie Downtown',
    'Sault College',
    'Algoma University',
    'Station Mall',
    'Sault Area Hospital',
    'Great Lakes Power Plant',
    'Airport',
    'Soo Pits',
  ]

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Post a New Ride</h1>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card">
          <h2 className="text-xl font-semibold mb-4 flex items-center">
            <MapPin className="h-5 w-5 mr-2 text-primary-600" />
            Route Details
          </h2>
          <div className="space-y-4">
            <div>
              <label htmlFor="origin" className="block text-sm font-medium text-gray-700 mb-1">
                Origin *
              </label>
              <input
                type="text"
                id="origin"
                name="origin"
                list="locations"
                required
                className="input-field"
                placeholder="Where are you starting from?"
                value={formData.origin}
                onChange={handleChange}
              />
              <datalist id="locations">
                {popularLocations.map(loc => (
                  <option key={loc} value={loc} />
                ))}
              </datalist>
            </div>
            <div>
              <label htmlFor="destination" className="block text-sm font-medium text-gray-700 mb-1">
                Destination *
              </label>
              <input
                type="text"
                id="destination"
                name="destination"
                list="locations"
                required
                className="input-field"
                placeholder="Where are you going?"
                value={formData.destination}
                onChange={handleChange}
              />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setMapMode('origin')}
                className="btn-secondary text-sm"
              >
                📍 Select Origin on Map
              </button>
              <button
                type="button"
                onClick={() => setMapMode('destination')}
                className="btn-secondary text-sm"
              >
                📍 Select Destination on Map
              </button>
            </div>
          </div>
        </div>

        {mapMode && (
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">
              Select {mapMode === 'origin' ? 'Origin' : 'Destination'} Location
            </h2>
            <Map
              enableLocationPicker={true}
              onLocationSelect={(lat, lng, address) => {
                if (mapMode === 'origin') {
                  setFormData({
                    ...formData,
                    origin: address,
                    originLat: lat,
                    originLon: lng,
                  })
                } else {
                  setFormData({
                    ...formData,
                    destination: address,
                    destinationLat: lat,
                    destinationLon: lng,
                  })
                }
                setMapMode(null)
              }}
              height="400px"
            />
            <button
              type="button"
              onClick={() => setMapMode(null)}
              className="btn-secondary mt-4"
            >
              Cancel
            </button>
          </div>
        )}

        <div className="card">
          <h2 className="text-xl font-semibold mb-4 flex items-center">
            <Calendar className="h-5 w-5 mr-2 text-primary-600" />
            Date & Time
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">
                Date *
              </label>
              <input
                type="date"
                id="date"
                name="date"
                required
                min={new Date().toISOString().split('T')[0]}
                className="input-field"
                value={formData.date}
                onChange={handleChange}
              />
            </div>
            <div>
              <label htmlFor="time" className="block text-sm font-medium text-gray-700 mb-1">
                Time *
              </label>
              <input
                type="time"
                id="time"
                name="time"
                required
                className="input-field"
                value={formData.time}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold mb-4 flex items-center">
            <CarIcon className="h-5 w-5 mr-2 text-primary-600" />
            Vehicle & Capacity
          </h2>
          <div className="space-y-4">
            <div>
              <label htmlFor="vehicle" className="block text-sm font-medium text-gray-700 mb-1">
                Vehicle (Optional)
              </label>
              <input
                type="text"
                id="vehicle"
                name="vehicle"
                className="input-field"
                placeholder="e.g., Honda Civic 2020"
                value={formData.vehicle}
                onChange={handleChange}
              />
            </div>
            <div>
              <label htmlFor="availableSeats" className="block text-sm font-medium text-gray-700 mb-1">
                Available Seats *
              </label>
              <select
                id="availableSeats"
                name="availableSeats"
                required
                className="input-field"
                value={formData.availableSeats}
                onChange={handleChange}
              >
                {[1, 2, 3, 4, 5, 6, 7].map(num => (
                  <option key={num} value={num}>
                    {num} {num === 1 ? 'seat' : 'seats'}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold mb-4 flex items-center">
            <DollarSign className="h-5 w-5 mr-2 text-primary-600" />
            Pricing
          </h2>
          <div>
            <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-1">
              Price per Passenger (CAD) *
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
              <input
                type="number"
                id="price"
                name="price"
                required
                min="0"
                step="0.50"
                className="input-field pl-8"
                placeholder="5.00"
                value={formData.price}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Additional Details</h2>
          <div className="space-y-4">
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                Description (Optional)
              </label>
              <textarea
                id="description"
                name="description"
                rows={4}
                className="input-field"
                placeholder="Any additional information about your ride..."
                value={formData.description}
                onChange={handleChange}
              />
            </div>
            <div className="space-y-2">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="isSmokingAllowed"
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  checked={formData.isSmokingAllowed}
                  onChange={handleChange}
                />
                <span className="ml-2 text-sm text-gray-700">Smoking allowed</span>
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="isPetFriendly"
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  checked={formData.isPetFriendly}
                  onChange={handleChange}
                />
                <span className="ml-2 text-sm text-gray-700">Pet friendly</span>
              </label>
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <button 
            type="submit" 
            className="btn-primary flex-1 py-3 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={loading}
          >
            {loading ? 'Posting...' : 'Post Ride'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="btn-secondary py-3 px-6"
            disabled={loading}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}

