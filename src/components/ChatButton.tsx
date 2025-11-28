import { useState } from 'react'
import { MessageCircle } from 'lucide-react'
import Chat from './Chat'

interface ChatButtonProps {
  rideId: string
  currentUserId: string
  otherUserId: string
  otherUserName: string
  className?: string
}

export default function ChatButton({
  rideId,
  currentUserId,
  otherUserId,
  otherUserName,
  className = ''
}: ChatButtonProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className={`btn-primary inline-flex items-center gap-2 ${className}`}
      >
        <MessageCircle className="h-5 w-5" />
        Message {otherUserName}
      </button>
      {isOpen && (
        <Chat
          rideId={rideId}
          currentUserId={currentUserId}
          otherUserId={otherUserId}
          otherUserName={otherUserName}
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  )
}

