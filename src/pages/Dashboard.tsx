import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { PlusCircle, Search, MapPin, Calendar, Clock, DollarSign, Users, Car } from 'lucide-react'
import { Ride } from '../types'
import { ridesAPI, bookingsAPI } from '../utils/api'
import { format } from 'date-fns'

export default function Dashboard() {
  const [user] = useState(() => {
    const userStr = localStorage.getItem('saultride_user')
    return userStr ? JSON.parse(userStr) : null
  })
  const [myRides, setMyRides] = useState<Ride[]>([])
  const [bookedRides, setBookedRides] = useState<Ride[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        const [myRidesData, bookingsData] = await Promise.all([
          ridesAPI.getMyRides(),
          bookingsAPI.getAll()
        ])
        
        setMyRides(myRidesData)
        
        // Get booked rides
        const userBookings = bookingsData.filter((b: any) => 
          b.passengerId === user?.id && b.status === 'confirmed'
        )
        
        const bookedRideIds = userBookings.map((b: any) => b.rideId)
        const bookedRidesData = await Promise.all(
          bookedRideIds.map((id: string) => ridesAPI.getById(id))
        )
        setBookedRides(bookedRidesData.filter(Boolean))
      } catch (error) {
        console.error('Error loading dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }
    
    if (user) {
      loadData()
    }
  }, [user])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {user?.name || 'User'}!
          </h1>
          <p className="text-gray-600 mt-1">Manage your rides and bookings</p>
        </div>
        <div className="flex gap-4">
          <Link to="/post-ride" className="btn-primary inline-flex items-center">
            <PlusCircle className="h-5 w-5 mr-2" />
            Post a Ride
          </Link>
          <Link to="/search-rides" className="btn-secondary inline-flex items-center">
            <Search className="h-5 w-5 mr-2" />
            Find Rides
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="bg-primary-100 p-3 rounded-lg">
              <Car className="h-6 w-6 text-primary-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">My Rides</p>
              <p className="text-2xl font-bold text-gray-900">{myRides.length}</p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center">
            <div className="bg-green-100 p-3 rounded-lg">
              <Calendar className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Booked Rides</p>
              <p className="text-2xl font-bold text-gray-900">{bookedRides.length}</p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center">
            <div className="bg-yellow-100 p-3 rounded-lg">
              <Users className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Passengers</p>
              <p className="text-2xl font-bold text-gray-900">
                {myRides.reduce((sum, ride) => sum + (ride.passengers?.length || 0), 0)}
              </p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center">
            <div className="bg-purple-100 p-3 rounded-lg">
              <DollarSign className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Earnings</p>
              <p className="text-2xl font-bold text-gray-900">
                ${myRides.reduce((sum, ride) => sum + (ride.passengers?.length || 0) * ride.price, 0)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* My Posted Rides */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">My Posted Rides</h2>
        {myRides.length === 0 ? (
          <div className="card text-center py-12">
            <Car className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-4">You haven't posted any rides yet</p>
            <Link to="/post-ride" className="btn-primary inline-block">
              Post Your First Ride
            </Link>
          </div>
        ) : (
          <div className="grid gap-4">
            {myRides.map(ride => (
              <Link
                key={ride.id}
                to={`/ride/${ride.id}`}
                className="card hover:shadow-xl transition-shadow"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <MapPin className="h-5 w-5 text-primary-600 mr-2" />
                      <span className="font-semibold">{ride.origin}</span>
                      <span className="mx-2">→</span>
                      <span className="font-semibold">{ride.destination}</span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        {format(new Date(ride.date), 'MMM d, yyyy')}
                      </div>
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 mr-1" />
                        {ride.time}
                      </div>
                      <div className="flex items-center">
                        <Users className="h-4 w-4 mr-1" />
                        {ride.availableSeats} seats available
                      </div>
                      <div className="flex items-center">
                        <DollarSign className="h-4 w-4 mr-1" />
                        ${ride.price}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-primary-600 font-semibold">
                      {ride.passengers?.length || 0}/{ride.availableSeats + (ride.passengers?.length || 0)} seats
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Booked Rides */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">My Booked Rides</h2>
        {bookedRides.length === 0 ? (
          <div className="card text-center py-12">
            <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-4">You haven't booked any rides yet</p>
            <Link to="/search-rides" className="btn-primary inline-block">
              Search for Rides
            </Link>
          </div>
        ) : (
          <div className="grid gap-4">
            {bookedRides.map(ride => (
              <Link
                key={ride.id}
                to={`/ride/${ride.id}`}
                className="card hover:shadow-xl transition-shadow"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <MapPin className="h-5 w-5 text-primary-600 mr-2" />
                      <span className="font-semibold">{ride.origin}</span>
                      <span className="mx-2">→</span>
                      <span className="font-semibold">{ride.destination}</span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        {format(new Date(ride.date), 'MMM d, yyyy')}
                      </div>
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 mr-1" />
                        {ride.time}
                      </div>
                      <div className="text-gray-900 font-medium">
                        Driver: {ride.driverName}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-primary-600 font-semibold">${ride.price}</span>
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

