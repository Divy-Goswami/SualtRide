import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { MessageCircle, MapPin, Calendar, Clock } from 'lucide-react'
import { messagesAPI } from '../utils/api'
import { format } from 'date-fns'

interface Conversation {
  rideId: string
  ride: any
  otherUser: { id: string; name: string } | null
  latestMessage: any
  unreadCount: number
}

export default function ChatList() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadConversations()
    // Refresh conversations every 5 seconds
    const interval = setInterval(loadConversations, 5000)
    return () => clearInterval(interval)
  }, [])

  const loadConversations = async () => {
    try {
      const data = await messagesAPI.getConversations()
      setConversations(data)
    } catch (error) {
      console.error('Error loading conversations:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const minutes = Math.floor(diff / 60000)

    if (minutes < 1) return 'Just now'
    if (minutes < 60) return `${minutes}m ago`
    if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`
    
    return format(date, 'MMM d, h:mm a')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Messages</h1>
        <p className="text-gray-600">Chat with drivers and passengers</p>
      </div>

      {conversations.length === 0 ? (
        <div className="card text-center py-12">
          <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-4">No conversations yet</p>
          <p className="text-sm text-gray-500">
            Start chatting by viewing a ride and clicking "Message"
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {conversations.map((conv) => (
            <Link
              key={conv.rideId}
              to={`/ride/${conv.rideId}`}
              className="card hover:shadow-xl transition-all block"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-semibold text-lg">
                      {conv.otherUser?.name || 'Unknown User'}
                    </h3>
                    {conv.unreadCount > 0 && (
                      <span className="bg-primary-600 text-white text-xs font-bold px-2 py-1 rounded-full">
                        {conv.unreadCount}
                      </span>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                    <MapPin className="h-4 w-4" />
                    <span>{conv.ride.origin}</span>
                    <span>→</span>
                    <span>{conv.ride.destination}</span>
                  </div>

                  {conv.latestMessage && (
                    <div className="mt-2">
                      <p className="text-sm text-gray-700 line-clamp-2">
                        {conv.latestMessage.message}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {formatTime(conv.latestMessage.createdAt)}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

