const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

// Helper function to get auth token
function getAuthToken(): string | null {
  return localStorage.getItem('saultride_token')
}

// Helper function to make API requests
async function apiRequest(
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> {
  const token = getAuthToken()
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }))
    throw new Error(error.error || `HTTP error! status: ${response.status}`)
  }

  return response
}

// Auth API
export const authAPI = {
  async register(userData: { name: string; email: string; password: string; phone?: string }) {
    const response = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    })
    const data = await response.json()
    if (data.token) {
      localStorage.setItem('saultride_token', data.token)
      localStorage.setItem('saultride_user', JSON.stringify(data.user))
    }
    return data
  },

  async login(email: string, password: string) {
    const response = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
    const data = await response.json()
    if (data.token) {
      localStorage.setItem('saultride_token', data.token)
      localStorage.setItem('saultride_user', JSON.stringify(data.user))
    }
    return data
  },

  async verify() {
    const response = await apiRequest('/auth/verify')
    return response.json()
  },

  logout() {
    localStorage.removeItem('saultride_token')
    localStorage.removeItem('saultride_user')
  },
}

// Rides API
export const ridesAPI = {
  async getAll(filters?: {
    origin?: string
    destination?: string
    date?: string
    maxPrice?: string
    driverId?: string
  }) {
    const params = new URLSearchParams()
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value)
      })
    }
    const queryString = params.toString()
    const endpoint = queryString ? `/rides?${queryString}` : '/rides'
    const response = await apiRequest(endpoint)
    return response.json()
  },

  async getById(id: string) {
    const response = await apiRequest(`/rides/${id}`)
    return response.json()
  },

  async getMyRides() {
    const response = await apiRequest('/rides/driver/my-rides')
    return response.json()
  },

  async create(rideData: any) {
    const response = await apiRequest('/rides', {
      method: 'POST',
      body: JSON.stringify(rideData),
    })
    return response.json()
  },

  async update(id: string, updates: any) {
    const response = await apiRequest(`/rides/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    })
    return response.json()
  },

  async delete(id: string) {
    const response = await apiRequest(`/rides/${id}`, {
      method: 'DELETE',
    })
    return response.json()
  },
}

// Bookings API
export const bookingsAPI = {
  async getAll() {
    const response = await apiRequest('/bookings')
    return response.json()
  },

  async getById(id: string) {
    const response = await apiRequest(`/bookings/${id}`)
    return response.json()
  },

  async create(bookingData: { rideId: string; seats: number }) {
    const response = await apiRequest('/bookings', {
      method: 'POST',
      body: JSON.stringify(bookingData),
    })
    return response.json()
  },

  async cancel(id: string) {
    const response = await apiRequest(`/bookings/${id}/cancel`, {
      method: 'PUT',
    })
    return response.json()
  },

  async delete(id: string) {
    const response = await apiRequest(`/bookings/${id}`, {
      method: 'DELETE',
    })
    return response.json()
  },
}

// Users API
export const usersAPI = {
  async getMe() {
    const response = await apiRequest('/users/me')
    return response.json()
  },

  async updateMe(updates: { name?: string; phone?: string }) {
    const response = await apiRequest('/users/me', {
      method: 'PUT',
      body: JSON.stringify(updates),
    })
    return response.json()
  },

  async getStats() {
    const response = await apiRequest('/users/me/stats')
    return response.json()
  },
}

// Messages API
export const messagesAPI = {
  async getConversations() {
    const response = await apiRequest('/messages/conversations')
    return response.json()
  },

  async getByRide(rideId: string) {
    const response = await apiRequest(`/messages/ride/${rideId}`)
    return response.json()
  },

  async send(messageData: { rideId: string; receiverId: string; message: string }) {
    const response = await apiRequest('/messages', {
      method: 'POST',
      body: JSON.stringify(messageData),
    })
    return response.json()
  },

  async markAsRead(rideId: string) {
    const response = await apiRequest(`/messages/read/${rideId}`, {
      method: 'PUT',
    })
    return response.json()
  },
}

