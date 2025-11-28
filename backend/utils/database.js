import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const DATA_DIR = path.join(__dirname, '../data')

// Ensure data directory exists
export async function ensureDataDir() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true })
  } catch (error) {
    console.error('Error creating data directory:', error)
  }
}

// Generic file operations
export async function readFile(fileName) {
  try {
    await ensureDataDir()
    const filePath = path.join(DATA_DIR, fileName)
    const data = await fs.readFile(filePath, 'utf8')
    return JSON.parse(data)
  } catch (error) {
    if (error.code === 'ENOENT') {
      return []
    }
    throw error
  }
}

export async function writeFile(fileName, data) {
  await ensureDataDir()
  const filePath = path.join(DATA_DIR, fileName)
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf8')
}

// User operations
export async function getUsers() {
  return await readFile('users.json')
}

export async function getUserById(id) {
  const users = await getUsers()
  return users.find(u => u.id === id)
}

export async function getUserByEmail(email) {
  const users = await getUsers()
  return users.find(u => u.email === email)
}

export async function createUser(userData) {
  const users = await getUsers()
  users.push(userData)
  await writeFile('users.json', users)
  return userData
}

export async function updateUser(id, updates) {
  const users = await getUsers()
  const index = users.findIndex(u => u.id === id)
  if (index === -1) return null
  
  users[index] = { ...users[index], ...updates }
  await writeFile('users.json', users)
  return users[index]
}

// Ride operations
export async function getRides() {
  return await readFile('rides.json')
}

export async function getRideById(id) {
  const rides = await getRides()
  return rides.find(r => r.id === id)
}

export async function getRidesByDriver(driverId) {
  const rides = await getRides()
  return rides.filter(r => r.driverId === driverId)
}

export async function createRide(rideData) {
  const rides = await getRides()
  rides.unshift(rideData)
  await writeFile('rides.json', rides)
  return rideData
}

export async function updateRide(id, updates) {
  const rides = await getRides()
  const index = rides.findIndex(r => r.id === id)
  if (index === -1) return null
  
  rides[index] = { ...rides[index], ...updates }
  await writeFile('rides.json', rides)
  return rides[index]
}

export async function deleteRide(id) {
  const rides = await getRides()
  const filteredRides = rides.filter(r => r.id !== id)
  await writeFile('rides.json', filteredRides)
  return true
}

// Booking operations
export async function getBookings() {
  return await readFile('bookings.json')
}

export async function getBookingById(id) {
  const bookings = await getBookings()
  return bookings.find(b => b.id === id)
}

export async function getBookingsByUser(userId) {
  const bookings = await getBookings()
  return bookings.filter(b => b.passengerId === userId || b.ride?.driverId === userId)
}

export async function getBookingsByRide(rideId) {
  const bookings = await getBookings()
  return bookings.filter(b => b.rideId === rideId)
}

export async function createBooking(bookingData) {
  const bookings = await getBookings()
  bookings.push(bookingData)
  await writeFile('bookings.json', bookings)
  return bookingData
}

export async function updateBooking(id, updates) {
  const bookings = await getBookings()
  const index = bookings.findIndex(b => b.id === id)
  if (index === -1) return null
  
  bookings[index] = { ...bookings[index], ...updates }
  await writeFile('bookings.json', bookings)
  return bookings[index]
}

export async function deleteBooking(id) {
  const bookings = await getBookings()
  const filteredBookings = bookings.filter(b => b.id !== id)
  await writeFile('bookings.json', filteredBookings)
  return true
}

// Message operations
export async function getMessages() {
  return await readFile('messages.json')
}

export async function getMessagesByRide(rideId) {
  const messages = await getMessages()
  return messages.filter(m => m.rideId === rideId).sort((a, b) => 
    new Date(a.createdAt) - new Date(b.createdAt)
  )
}

export async function getConversationsByUser(userId) {
  const messages = await getMessages()
  const rides = await getRides()
  
  // Get all unique ride IDs where user is involved
  const userRides = new Set()
  messages.forEach(msg => {
    if (msg.senderId === userId || msg.receiverId === userId) {
      userRides.add(msg.rideId)
    }
  })
  
  // Get latest message for each conversation
  const conversations = []
  for (const rideId of userRides) {
    const rideMessages = messages.filter(m => m.rideId === rideId)
    const latestMessage = rideMessages[rideMessages.length - 1]
    const ride = rides.find(r => r.id === rideId)
    
    if (ride) {
      const otherUserId = latestMessage.senderId === userId 
        ? latestMessage.receiverId 
        : latestMessage.senderId
      const otherUser = await getUserById(otherUserId)
      
      conversations.push({
        rideId,
        ride,
        otherUser: otherUser ? { id: otherUser.id, name: otherUser.name } : null,
        latestMessage,
        unreadCount: rideMessages.filter(m => 
          m.receiverId === userId && !m.read
        ).length
      })
    }
  }
  
  // Sort by latest message time
  conversations.sort((a, b) => 
    new Date(b.latestMessage.createdAt) - new Date(a.latestMessage.createdAt)
  )
  
  return conversations
}

export async function createMessage(messageData) {
  const messages = await getMessages()
  messages.push(messageData)
  await writeFile('messages.json', messages)
  return messageData
}

export async function markMessagesAsRead(rideId, userId) {
  const messages = await getMessages()
  let updated = false
  messages.forEach(msg => {
    if (msg.rideId === rideId && msg.receiverId === userId && !msg.read) {
      msg.read = true
      msg.readAt = new Date().toISOString()
      updated = true
    }
  })
  if (updated) {
    await writeFile('messages.json', messages)
  }
  return updated
}

// Initialize with sample data if files don't exist
export async function initializeSampleData() {
  const users = await getUsers()
  const rides = await getRides()

  // Initialize empty users if needed
  if (users.length === 0) {
    await writeFile('users.json', [])
    console.log('✅ Initialized users storage')
  }

  // Initialize empty rides if needed
  if (rides.length === 0) {
    await writeFile('rides.json', [])
    console.log('✅ Initialized rides storage')
  }

  // Initialize empty bookings if needed
  const bookings = await getBookings()
  if (bookings.length === 0) {
    await writeFile('bookings.json', [])
    console.log('✅ Initialized bookings storage')
  }

  // Initialize empty messages if needed
  const messages = await getMessages()
  if (messages.length === 0) {
    await writeFile('messages.json', [])
    console.log('✅ Initialized messages storage')
  }
}

