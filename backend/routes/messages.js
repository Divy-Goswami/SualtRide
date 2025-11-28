import express from 'express'
import { v4 as uuidv4 } from 'uuid'
import { authenticateToken } from '../middleware/auth.js'
import {
  getMessagesByRide,
  getConversationsByUser,
  createMessage,
  markMessagesAsRead,
  getRideById,
  getUserById
} from '../utils/database.js'

const router = express.Router()

// Get conversations for current user
router.get('/conversations', authenticateToken, async (req, res) => {
  try {
    const conversations = await getConversationsByUser(req.user.id)
    res.json(conversations)
  } catch (error) {
    console.error('Error fetching conversations:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Get messages for a specific ride
router.get('/ride/:rideId', authenticateToken, async (req, res) => {
  try {
    const { rideId } = req.params
    
    // Verify user has access to this ride
    const ride = await getRideById(rideId)
    if (!ride) {
      return res.status(404).json({ error: 'Ride not found' })
    }

    // Check if user is driver or passenger
    const isDriver = ride.driverId === req.user.id
    const isPassenger = ride.passengers?.includes(req.user.id)
    
    if (!isDriver && !isPassenger) {
      return res.status(403).json({ error: 'Access denied' })
    }

    const messages = await getMessagesByRide(rideId)
    
    // Mark messages as read
    await markMessagesAsRead(rideId, req.user.id)
    
    res.json(messages)
  } catch (error) {
    console.error('Error fetching messages:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Send a message
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { rideId, receiverId, message } = req.body

    if (!rideId || !receiverId || !message || !message.trim()) {
      return res.status(400).json({ error: 'Ride ID, receiver ID, and message are required' })
    }

    // Verify ride exists and user has access
    const ride = await getRideById(rideId)
    if (!ride) {
      return res.status(404).json({ error: 'Ride not found' })
    }

    const isDriver = ride.driverId === req.user.id
    const isPassenger = ride.passengers?.includes(req.user.id)
    
    if (!isDriver && !isPassenger) {
      return res.status(403).json({ error: 'Access denied' })
    }

    // Verify receiver is driver or passenger
    const receiverIsDriver = ride.driverId === receiverId
    const receiverIsPassenger = ride.passengers?.includes(receiverId)
    
    if (!receiverIsDriver && !receiverIsPassenger) {
      return res.status(400).json({ error: 'Invalid receiver' })
    }

    // Get sender and receiver info
    const sender = await getUserById(req.user.id)
    const receiver = await getUserById(receiverId)

    if (!sender || !receiver) {
      return res.status(404).json({ error: 'User not found' })
    }

    // Create message
    const newMessage = {
      id: uuidv4(),
      rideId,
      senderId: req.user.id,
      senderName: sender.name,
      receiverId,
      receiverName: receiver.name,
      message: message.trim(),
      read: false,
      createdAt: new Date().toISOString()
    }

    const createdMessage = await createMessage(newMessage)
    res.status(201).json(createdMessage)
  } catch (error) {
    console.error('Error creating message:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Mark messages as read
router.put('/read/:rideId', authenticateToken, async (req, res) => {
  try {
    const { rideId } = req.params
    
    await markMessagesAsRead(rideId, req.user.id)
    res.json({ message: 'Messages marked as read' })
  } catch (error) {
    console.error('Error marking messages as read:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

export default router

