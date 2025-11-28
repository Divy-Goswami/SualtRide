export interface User {
  id: string
  name: string
  email: string
  phone?: string
  rating?: number
  avatar?: string
}

export interface Ride {
  id: string
  driverId: string
  driverName: string
  driverAvatar?: string
  driverRating?: number
  origin: string
  destination: string
  originLat?: number
  originLon?: number
  destinationLat?: number
  destinationLon?: number
  date: string
  time: string
  availableSeats: number
  price: number
  description?: string
  vehicle?: string
  isSmokingAllowed: boolean
  isPetFriendly: boolean
  passengers?: string[]
}

export interface Booking {
  id: string
  rideId: string
  passengerId: string
  status: 'pending' | 'confirmed' | 'cancelled'
  seats: number
  createdAt: string
}
