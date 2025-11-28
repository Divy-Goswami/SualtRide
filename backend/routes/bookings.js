import express from 'express'
import { v4 as uuidv4 } from 'uuid'
import { authenticateToken } from '../middleware/auth.js'
import {
  getBookings,
  getBookingById,
  getBookingsByUser,
  getBookingsByRide,
  createBooking,
  updateBooking,
  deleteBooking,
  getRideById,
  updateRide
} from '../utils/database.js'

const router = express.Router()

// Get all bookings (authenticated)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const bookings = await getBookingsByUser(req.user.id)
    res.json(bookings)
  } catch (error) {
    console.error('Error fetching bookings:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Get booking by ID (authenticated)
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const booking = await getBookingById(req.params.id)

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' })
    }

    // Check if user has access (passenger or driver)
    const ride = await getRideById(booking.rideId)
    if (booking.passengerId !== req.user.id && ride.driverId !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' })
    }

    res.json(booking)
  } catch (error) {
    console.error('Error fetching booking:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Create new booking (authenticated)
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { rideId, seats } = req.body

    if (!rideId || !seats) {
      return res.status(400).json({ error: 'Ride ID and number of seats are required' })
    }

    const numSeats = parseInt(seats)
    if (numSeats < 1) {
      return res.status(400).json({ error: 'Number of seats must be at least 1' })
    }

    // Get ride
    const ride = await getRideById(rideId)
    if (!ride) {
      return res.status(404).json({ error: 'Ride not found' })
    }

    // Check if user is the driver
    if (ride.driverId === req.user.id) {
      return res.status(400).json({ error: 'You cannot book your own ride' })
    }

    // Check if already booked
    const existingBookings = await getBookingsByRide(rideId)
    const userBooking = existingBookings.find(b => b.passengerId === req.user.id && b.status !== 'cancelled')
    if (userBooking) {
      return res.status(400).json({ error: 'You have already booked this ride' })
    }

    // Check available seats
    const totalBookedSeats = existingBookings
      .filter(b => b.status === 'confirmed')
      .reduce((sum, b) => sum + b.seats, 0)

    if (ride.availableSeats - totalBookedSeats < numSeats) {
      return res.status(400).json({ error: 'Not enough available seats' })
    }

    // Create booking
    const newBooking = {
      id: uuidv4(),
      rideId,
      passengerId: req.user.id,
      seats: numSeats,
      status: 'confirmed',
      createdAt: new Date().toISOString()
    }

    const createdBooking = await createBooking(newBooking)

    // Update ride passengers list and available seats
    const updatedPassengers = [...(ride.passengers || []), req.user.id]
    await updateRide(rideId, {
      passengers: updatedPassengers,
      availableSeats: ride.availableSeats - numSeats
    })

    res.status(201).json(createdBooking)
  } catch (error) {
    console.error('Error creating booking:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Cancel booking (authenticated)
router.put('/:id/cancel', authenticateToken, async (req, res) => {
  try {
    const booking = await getBookingById(req.params.id)

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' })
    }

    // Check if user is the passenger
    if (booking.passengerId !== req.user.id) {
      return res.status(403).json({ error: 'You can only cancel your own bookings' })
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ error: 'Booking is already cancelled' })
    }

    // Update booking status
    await updateBooking(req.params.id, { status: 'cancelled' })

    // Update ride available seats
    const ride = await getRideById(booking.rideId)
    if (ride) {
      const updatedPassengers = ride.passengers.filter(id => id !== req.user.id)
      await updateRide(booking.rideId, {
        passengers: updatedPassengers,
        availableSeats: ride.availableSeats + booking.seats
      })
    }

    res.json({ message: 'Booking cancelled successfully' })
  } catch (error) {
    console.error('Error cancelling booking:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Delete booking (authenticated)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const booking = await getBookingById(req.params.id)

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' })
    }

    // Check if user has permission (passenger or driver)
    const ride = await getRideById(booking.rideId)
    if (booking.passengerId !== req.user.id && ride.driverId !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' })
    }

    // Update ride if booking was confirmed
    if (booking.status === 'confirmed') {
      const updatedPassengers = ride.passengers.filter(id => id !== booking.passengerId)
      await updateRide(booking.rideId, {
        passengers: updatedPassengers,
        availableSeats: ride.availableSeats + booking.seats
      })
    }

    await deleteBooking(req.params.id)
    res.json({ message: 'Booking deleted successfully' })
  } catch (error) {
    console.error('Error deleting booking:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

export default router

