import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, Calendar, Clock, DollarSign, Users, Star, Search as SearchIcon } from 'lucide-react'
import { Ride } from '../types'
import { ridesAPI } from '../utils/api'
import { format } from 'date-fns'

export default function SearchRides() {
  const [filteredRides, setFilteredRides] = useState<Ride[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    origin: '',
    destination: '',
    date: '',
    maxPrice: '',
  })

  useEffect(() => {
    const loadRides = async () => {
      try {
        setLoading(true)
        const rides = await ridesAPI.getAll(filters)
        setFilteredRides(rides)
      } catch (error) {
        console.error('Error loading rides:', error)
      } finally {
        setLoading(false)
      }
    }

    loadRides()
  }, [filters])

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    })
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
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Search for Rides</h1>
        <p className="text-gray-600">Find rides that match your route and schedule</p>
      </div>

      {/* Search Filters */}
      <div className="card">
        <div className="flex items-center mb-4">
          <SearchIcon className="h-5 w-5 mr-2 text-primary-600" />
          <h2 className="text-xl font-semibold">Filters</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="origin" className="block text-sm font-medium text-gray-700 mb-1">
              From
            </label>
            <input
              type="text"
              id="origin"
              name="origin"
              list="locations"
              className="input-field"
              placeholder="Origin"
              value={filters.origin}
              onChange={handleFilterChange}
            />
            <datalist id="locations">
              {popularLocations.map(loc => (
                <option key={loc} value={loc} />
              ))}
            </datalist>
          </div>
          <div>
            <label htmlFor="destination" className="block text-sm font-medium text-gray-700 mb-1">
              To
            </label>
            <input
              type="text"
              id="destination"
              name="destination"
              list="locations"
              className="input-field"
              placeholder="Destination"
              value={filters.destination}
              onChange={handleFilterChange}
            />
          </div>
          <div>
            <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">
              Date
            </label>
            <input
              type="date"
              id="date"
              name="date"
              className="input-field"
              value={filters.date}
              onChange={handleFilterChange}
            />
          </div>
          <div>
            <label htmlFor="maxPrice" className="block text-sm font-medium text-gray-700 mb-1">
              Max Price (CAD)
            </label>
            <input
              type="number"
              id="maxPrice"
              name="maxPrice"
              className="input-field"
              placeholder="No limit"
              min="0"
              step="0.50"
              value={filters.maxPrice}
              onChange={handleFilterChange}
            />
          </div>
        </div>
      </div>

      {/* Results */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-900">
            Available Rides ({filteredRides.length})
          </h2>
        </div>

        {loading ? (
          <div className="card text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading rides...</p>
          </div>
        ) : filteredRides.length === 0 ? (
          <div className="card text-center py-12">
            <SearchIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-2">No rides found matching your criteria</p>
            <p className="text-sm text-gray-500">Try adjusting your filters or check back later</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {filteredRides.map(ride => (
              <Link
                key={ride.id}
                to={`/ride/${ride.id}`}
                className="card hover:shadow-xl transition-all hover:border-primary-300 border-2 border-transparent"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center mb-2">
                        <MapPin className="h-5 w-5 text-primary-600 mr-2" />
                        <div>
                          <span className="font-semibold text-lg">{ride.origin}</span>
                          <span className="mx-2 text-gray-400">→</span>
                          <span className="font-semibold text-lg">{ride.destination}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-primary-600">
                          ${ride.price}
                        </div>
                        <div className="text-sm text-gray-500">per person</div>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-3">
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        {format(new Date(ride.date), 'EEE, MMM d, yyyy')}
                      </div>
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 mr-1" />
                        {ride.time}
                      </div>
                      <div className="flex items-center">
                        <Users className="h-4 w-4 mr-1" />
                        {ride.availableSeats} {ride.availableSeats === 1 ? 'seat' : 'seats'} available
                      </div>
                      {ride.vehicle && (
                        <div className="flex items-center">
                          <span className="text-gray-400">•</span>
                          <span className="ml-1">{ride.vehicle}</span>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center mr-2">
                          <span className="text-primary-600 font-semibold text-sm">
                            {ride.driverName.charAt(0)}
                          </span>
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{ride.driverName}</div>
                          {ride.driverRating && (
                            <div className="flex items-center text-sm text-gray-600">
                              <Star className="h-3 w-3 text-yellow-400 fill-current mr-1" />
                              {ride.driverRating}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {ride.isPetFriendly && (
                          <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
                            Pet Friendly
                          </span>
                        )}
                        {ride.isSmokingAllowed && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                            Smoking Allowed
                          </span>
                        )}
                      </div>
                    </div>
                    {ride.description && (
                      <p className="mt-3 text-sm text-gray-600 line-clamp-2">
                        {ride.description}
                      </p>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

