import { Ride } from '../types'

export const mockRides: Ride[] = [
  {
    id: '1',
    driverId: 'driver1',
    driverName: 'John Smith',
    driverRating: 4.8,
    origin: 'Sault Ste. Marie Downtown',
    destination: 'Sault College',
    date: '2024-01-15',
    time: '08:00',
    availableSeats: 3,
    price: 5,
    description: 'Daily commute to college. Clean car, no smoking.',
    vehicle: 'Honda Civic 2020',
    isSmokingAllowed: false,
    isPetFriendly: false,
  },
  {
    id: '2',
    driverId: 'driver2',
    driverName: 'Sarah Johnson',
    driverRating: 4.9,
    origin: 'Station Mall',
    destination: 'Great Lakes Power Plant',
    date: '2024-01-15',
    time: '07:30',
    availableSeats: 2,
    price: 7,
    description: 'Early morning ride. Pet friendly vehicle.',
    vehicle: 'Toyota Camry 2022',
    isSmokingAllowed: false,
    isPetFriendly: true,
  },
  {
    id: '3',
    driverId: 'driver3',
    driverName: 'Mike Thompson',
    driverRating: 4.7,
    origin: 'Algoma University',
    destination: 'Sault Area Hospital',
    date: '2024-01-16',
    time: '14:00',
    availableSeats: 4,
    price: 6,
    description: 'Afternoon ride. Comfortable SUV.',
    vehicle: 'Ford Explorer 2021',
    isSmokingAllowed: false,
    isPetFriendly: true,
  },
]

export function getRides(): Ride[] {
  const stored = localStorage.getItem('saultride_rides')
  return stored ? JSON.parse(stored) : mockRides
}

export function saveRide(ride: Ride): void {
  const rides = getRides()
  rides.unshift(ride)
  localStorage.setItem('saultride_rides', JSON.stringify(rides))
}

export function getRideById(id: string): Ride | undefined {
  const rides = getRides()
  return rides.find(ride => ride.id === id)
}

export function updateRide(id: string, updates: Partial<Ride>): void {
  const rides = getRides()
  const index = rides.findIndex(ride => ride.id === id)
  if (index !== -1) {
    rides[index] = { ...rides[index], ...updates }
    localStorage.setItem('saultride_rides', JSON.stringify(rides))
  }
}

