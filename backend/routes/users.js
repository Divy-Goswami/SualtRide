import express from 'express'
import { authenticateToken } from '../middleware/auth.js'
import {
  getUserById,
  updateUser,
  getRidesByDriver,
  getBookings
} from '../utils/database.js'

const router = express.Router()

// Get current user profile (authenticated)
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const user = await getUserById(req.user.id)
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }

    const { password, ...userWithoutPassword } = user
    res.json(userWithoutPassword)
  } catch (error) {
    console.error('Error fetching user:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Update user profile (authenticated)
router.put('/me', authenticateToken, async (req, res) => {
  try {
    const { name, phone } = req.body
    const updates = {}

    if (name) updates.name = name
    if (phone !== undefined) updates.phone = phone

    const updatedUser = await updateUser(req.user.id, updates)
    
    if (!updatedUser) {
      return res.status(404).json({ error: 'User not found' })
    }

    const { password, ...userWithoutPassword } = updatedUser
    res.json(userWithoutPassword)
  } catch (error) {
    console.error('Error updating user:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Get user statistics (authenticated)
router.get('/me/stats', authenticateToken, async (req, res) => {
  try {
    const myRides = await getRidesByDriver(req.user.id)
    const allBookings = await getBookings()
    const myBookings = allBookings.filter(b => b.passengerId === req.user.id && b.status === 'confirmed')
    
    const totalPassengers = myRides.reduce((sum, ride) => sum + (ride.passengers?.length || 0), 0)
    const totalEarnings = myRides.reduce((sum, ride) => {
      const rideBookings = allBookings.filter(b => b.rideId === ride.id && b.status === 'confirmed')
      const rideEarnings = rideBookings.reduce((sum, b) => sum + (b.seats * ride.price), 0)
      return sum + rideEarnings
    }, 0)

    res.json({
      ridesPosted: myRides.length,
      ridesBooked: myBookings.length,
      totalPassengers,
      totalEarnings: parseFloat(totalEarnings.toFixed(2))
    })
  } catch (error) {
    console.error('Error fetching user stats:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

export default router

