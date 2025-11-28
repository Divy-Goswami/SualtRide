import express from 'express'
import { v4 as uuidv4 } from 'uuid'
import { authenticateToken } from '../middleware/auth.js'
import {
  getRides,
  getRideById,
  getRidesByDriver,
  createRide,
  updateRide,
  deleteRide,
  getUserById
} from '../utils/database.js'

const router = express.Router()

// Get all rides (with optional filters)
router.get('/', async (req, res) => {
  try {
    let rides = await getRides()

    // Apply filters
    const { origin, destination, date, maxPrice, driverId } = req.query

    if (origin) {
      rides = rides.filter(ride => 
        ride.origin.toLowerCase().includes(origin.toLowerCase())
      )
    }

    if (destination) {
      rides = rides.filter(ride =>
        ride.destination.toLowerCase().includes(destination.toLowerCase())
      )
    }

    if (date) {
      rides = rides.filter(ride => ride.date === date)
    }

    if (maxPrice) {
      const price = parseFloat(maxPrice)
      rides = rides.filter(ride => ride.price <= price)
    }

    if (driverId) {
      rides = rides.filter(ride => ride.driverId === driverId)
    }

    // Sort by date (newest first)
    rides.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

    res.json(rides)
  } catch (error) {
    console.error('Error fetching rides:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Get single ride by ID
router.get('/:id', async (req, res) => {
  try {
    const ride = await getRideById(req.params.id)
    
    if (!ride) {
      return res.status(404).json({ error: 'Ride not found' })
    }

    res.json(ride)
  } catch (error) {
    console.error('Error fetching ride:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Get rides by driver (authenticated)
router.get('/driver/my-rides', authenticateToken, async (req, res) => {
  try {
    const rides = await getRidesByDriver(req.user.id)
    res.json(rides)
  } catch (error) {
    console.error('Error fetching driver rides:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Create new ride (authenticated)
router.post('/', authenticateToken, async (req, res) => {
  try {
    const {
      origin,
      destination,
      originLat,
      originLon,
      destinationLat,
      destinationLon,
      date,
      time,
      availableSeats,
      price,
      description,
      vehicle,
      isSmokingAllowed,
      isPetFriendly
    } = req.body

    // Validation
    if (!origin || !destination || !date || !time || !availableSeats || !price) {
      return res.status(400).json({
        error: 'Origin, destination, date, time, availableSeats, and price are required'
      })
    }

    // Get driver info
    const driver = await getUserById(req.user.id)
    if (!driver) {
      return res.status(404).json({ error: 'User not found' })
    }

    // Create ride
    const newRide = {
      id: uuidv4(),
      driverId: req.user.id,
      driverName: driver.name,
      driverRating: driver.rating || null,
      origin,
      destination,
      originLat: originLat ? parseFloat(originLat) : null,
      originLon: originLon ? parseFloat(originLon) : null,
      destinationLat: destinationLat ? parseFloat(destinationLat) : null,
      destinationLon: destinationLon ? parseFloat(destinationLon) : null,
      date,
      time,
      availableSeats: parseInt(availableSeats),
      price: parseFloat(price),
      description: description || null,
      vehicle: vehicle || null,
      isSmokingAllowed: Boolean(isSmokingAllowed),
      isPetFriendly: Boolean(isPetFriendly),
      passengers: [],
      createdAt: new Date().toISOString()
    }

    const createdRide = await createRide(newRide)
    res.status(201).json(createdRide)
  } catch (error) {
    console.error('Error creating ride:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Update ride (authenticated, only by driver)
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const ride = await getRideById(req.params.id)

    if (!ride) {
      return res.status(404).json({ error: 'Ride not found' })
    }

    if (ride.driverId !== req.user.id) {
      return res.status(403).json({ error: 'You can only update your own rides' })
    }

    const updatedRide = await updateRide(req.params.id, req.body)
    res.json(updatedRide)
  } catch (error) {
    console.error('Error updating ride:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Delete ride (authenticated, only by driver)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const ride = await getRideById(req.params.id)

    if (!ride) {
      return res.status(404).json({ error: 'Ride not found' })
    }

    if (ride.driverId !== req.user.id) {
      return res.status(403).json({ error: 'You can only delete your own rides' })
    }

    await deleteRide(req.params.id)
    res.json({ message: 'Ride deleted successfully' })
  } catch (error) {
    console.error('Error deleting ride:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

export default router

