import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { MapPin, Calendar, Clock, DollarSign, Users, Star, User, Phone, Car, CheckCircle, XCircle } from 'lucide-react'
import { Ride } from '../types'
import { ridesAPI, bookingsAPI } from '../utils/api'
import { format } from 'date-fns'
import Map from '../components/Map'
import WeatherWidget from '../components/WeatherWidget'
import ChatButton from '../components/ChatButton'

export default function RideDetails() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [ride, setRide] = useState<Ride | null>(null)
  const [loading, setLoading] = useState(true)
  const [user] = useState(() => {
    const userStr = localStorage.getItem('saultride_user')
    return userStr ? JSON.parse(userStr) : null
  })
  const [seatsToBook, setSeatsToBook] = useState(1)
  const [isBooking, setIsBooking] = useState(false)
  const [bookingSuccess, setBookingSuccess] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadRide = async () => {
      if (id) {
        try {
          setLoading(true)
          const rideData = await ridesAPI.getById(id)
          setRide(rideData)
        } catch (error: any) {
          setError(error.message || 'Failed to load ride')
        } finally {
          setLoading(false)
        }
      }
    }
    loadRide()
  }, [id])

  if (!ride) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Ride not found</p>
        <button onClick={() => navigate('/search-rides')} className="btn-primary mt-4">
          Search for Rides
        </button>
      </div>
    )
  }

  const isDriver = ride?.driverId === user?.id
  const isBooked = ride?.passengers?.includes(user?.id || '')

  const handleBooking = async () => {
    if (!user || !ride) {
      navigate('/login')
      return
    }

    setIsBooking(true)
    setError('')
    
    try {
      await bookingsAPI.create({
        rideId: ride.id,
        seats: seatsToBook,
      })
      
      // Reload ride data
      const updatedRide = await ridesAPI.getById(ride.id)
      setRide(updatedRide)
      setBookingSuccess(true)
    } catch (err: any) {
      setError(err.message || 'Failed to book ride. Please try again.')
    } finally {
      setIsBooking(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!ride || error) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">{error || 'Ride not found'}</p>
        <button onClick={() => navigate('/search-rides')} className="btn-primary mt-4">
          Search for Rides
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="card">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center mb-3">
              <MapPin className="h-6 w-6 text-primary-600 mr-2" />
              <div>
                <div className="text-xl font-bold text-gray-900">{ride.origin}</div>
                <div className="text-gray-400 my-1">↓</div>
                <div className="text-xl font-bold text-gray-900">{ride.destination}</div>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-primary-600">${ride.price}</div>
            <div className="text-sm text-gray-500">per passenger</div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-gray-200">
          <div className="flex items-center">
            <Calendar className="h-5 w-5 text-gray-400 mr-2" />
            <div>
              <div className="text-sm text-gray-500">Date</div>
              <div className="font-semibold">{format(new Date(ride.date), 'MMM d, yyyy')}</div>
            </div>
          </div>
          <div className="flex items-center">
            <Clock className="h-5 w-5 text-gray-400 mr-2" />
            <div>
              <div className="text-sm text-gray-500">Time</div>
              <div className="font-semibold">{ride.time}</div>
            </div>
          </div>
          <div className="flex items-center">
            <Users className="h-5 w-5 text-gray-400 mr-2" />
            <div>
              <div className="text-sm text-gray-500">Seats</div>
              <div className="font-semibold">{ride.availableSeats} available</div>
            </div>
          </div>
          <div className="flex items-center">
            <Car className="h-5 w-5 text-gray-400 mr-2" />
            <div>
              <div className="text-sm text-gray-500">Vehicle</div>
              <div className="font-semibold">{ride.vehicle || 'Not specified'}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Driver Info */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Driver Information</h2>
        <div className="flex items-center">
          <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mr-4">
            <span className="text-primary-600 font-bold text-xl">
              {ride.driverName.charAt(0)}
            </span>
          </div>
          <div className="flex-1">
            <div className="flex items-center mb-1">
              <span className="font-semibold text-lg">{ride.driverName}</span>
              {ride.driverRating && (
                <div className="flex items-center ml-3">
                  <Star className="h-4 w-4 text-yellow-400 fill-current mr-1" />
                  <span className="text-sm text-gray-600">{ride.driverRating}</span>
                </div>
              )}
            </div>
            <div className="text-sm text-gray-600">
              Verified driver in Sault Ste. Marie
            </div>
          </div>
        </div>
      </div>

      {/* Route Map */}
      {(ride.originLat && ride.originLon && ride.destinationLat && ride.destinationLon) && (
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Route Map</h2>
          <Map
            center={[ride.originLat, ride.originLon]}
            zoom={12}
            markers={[
              {
                position: [ride.originLat, ride.originLon],
                label: 'Origin',
                popup: ride.origin
              },
              {
                position: [ride.destinationLat, ride.destinationLon],
                label: 'Destination',
                popup: ride.destination
              }
            ]}
            height="400px"
          />
        </div>
      )}

      {/* Weather Information */}
      {(ride.originLat && ride.originLon) && (
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Weather at Origin</h2>
          <WeatherWidget lat={ride.originLat} lon={ride.originLon} />
        </div>
      )}

      {/* Additional Details */}
      {(ride.description || ride.isPetFriendly || ride.isSmokingAllowed) && (
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Additional Details</h2>
          {ride.description && (
            <p className="text-gray-700 mb-4">{ride.description}</p>
          )}
          <div className="flex gap-3">
            {ride.isPetFriendly && (
              <span className="inline-flex items-center px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
                <CheckCircle className="h-4 w-4 mr-1" />
                Pet Friendly
              </span>
            )}
            {ride.isSmokingAllowed && (
              <span className="inline-flex items-center px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                <XCircle className="h-4 w-4 mr-1" />
                Smoking Allowed
              </span>
            )}
            {!ride.isPetFriendly && (
              <span className="inline-flex items-center px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm">
                <XCircle className="h-4 w-4 mr-1" />
                No Pets
              </span>
            )}
            {!ride.isSmokingAllowed && (
              <span className="inline-flex items-center px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
                <CheckCircle className="h-4 w-4 mr-1" />
                No Smoking
              </span>
            )}
          </div>
        </div>
      )}

      {/* Chat Section */}
      {!isDriver && ride.driverId && (
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Contact Driver</h2>
          <ChatButton
            rideId={ride.id}
            currentUserId={user?.id || ''}
            otherUserId={ride.driverId}
            otherUserName={ride.driverName}
          />
        </div>
      )}

      {isDriver && ride.passengers && ride.passengers.length > 0 && (
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Passengers</h2>
          <div className="space-y-2">
            {ride.passengers.map((passengerId: string) => (
              <div key={passengerId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="font-medium">Passenger {passengerId.slice(0, 8)}</span>
                <ChatButton
                  rideId={ride.id}
                  currentUserId={user?.id || ''}
                  otherUserId={passengerId}
                  otherUserName={`Passenger ${passengerId.slice(0, 8)}`}
                  className="text-sm"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Booking Section */}
      {!isDriver && (
        <div className="card bg-primary-50 border-2 border-primary-200">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}
          {bookingSuccess ? (
            <div className="text-center py-4">
              <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-2" />
              <h3 className="text-xl font-semibold text-gray-900 mb-1">Booking Confirmed!</h3>
              <p className="text-gray-600 mb-4">
                You've successfully booked {seatsToBook} {seatsToBook === 1 ? 'seat' : 'seats'} on this ride.
              </p>
              <div className="flex gap-3 justify-center">
                <button onClick={() => navigate('/dashboard')} className="btn-primary">
                  Go to Dashboard
                </button>
                <button 
                  onClick={() => navigate(`/ride/${ride.id}/track`)} 
                  className="btn-secondary"
                >
                  Track Ride
                </button>
              </div>
            </div>
          ) : (
            <>
              <h2 className="text-xl font-semibold mb-4">Book This Ride</h2>
              {ride.availableSeats > 0 ? (
                <div className="space-y-4">
                  <div>
                    <label htmlFor="seats" className="block text-sm font-medium text-gray-700 mb-2">
                      Number of Seats
                    </label>
                    <select
                      id="seats"
                      className="input-field"
                      value={seatsToBook}
                      onChange={(e) => setSeatsToBook(parseInt(e.target.value))}
                    >
                      {Array.from({ length: Math.min(ride.availableSeats, 4) }, (_, i) => i + 1).map(num => (
                        <option key={num} value={num}>
                          {num} {num === 1 ? 'seat' : 'seats'}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex justify-between items-center pt-4 border-t border-primary-200">
                    <div>
                      <div className="text-sm text-gray-600">Total Price</div>
                      <div className="text-2xl font-bold text-gray-900">
                        ${(ride.price * seatsToBook).toFixed(2)}
                      </div>
                    </div>
                    <button
                      onClick={handleBooking}
                      disabled={isBooking || isBooked}
                      className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isBooking ? 'Booking...' : isBooked ? 'Already Booked' : 'Book Now'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-gray-600 mb-4">This ride is fully booked</p>
                  <button onClick={() => navigate('/search-rides')} className="btn-secondary">
                    Search Other Rides
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {isDriver && (
        <div className="card bg-blue-50 border-2 border-blue-200">
          <div className="text-center py-4">
            <User className="h-12 w-12 text-blue-600 mx-auto mb-2" />
            <h3 className="text-xl font-semibold text-gray-900 mb-1">This is Your Ride</h3>
            <p className="text-gray-600 mb-4">
              You're the driver for this ride. Manage it from your dashboard.
            </p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => navigate('/dashboard')} className="btn-primary">
                Go to Dashboard
              </button>
              <button 
                onClick={() => navigate(`/ride/${ride.id}/track`)} 
                className="btn-secondary"
              >
                Track This Ride
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

