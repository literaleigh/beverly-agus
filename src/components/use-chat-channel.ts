import { useEffect, useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { getClientPusher } from '@/lib/pusher'
import { pusherChannels } from '@/lib/pusher-channels'
import { markMessagesReadFn } from '@/data/chat.functions'

export function useChatChannel(
  chatId: string,
  keys: { detail: readonly unknown[]; lists: readonly unknown[] },
) {
  const queryClient = useQueryClient()
  const [otherPartyTyping, setOtherPartyTyping] = useState(false)
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => {
    const pusher = getClientPusher()
    const channel = pusher.subscribe(pusherChannels.chat(chatId))

    channel.bind('message-read', () => {
      queryClient.invalidateQueries({ queryKey: keys.detail })
    })

    channel.bind('typing', () => {
      setOtherPartyTyping(true)
      clearTimeout(typingTimeoutRef.current)
      typingTimeoutRef.current = setTimeout(
        () => setOtherPartyTyping(false),
        4500,
      )
    })

    const socketId = pusher.connection.socket_id
    if (socketId) {
      markMessagesReadFn({ data: { chatId, socketId } }).then(() =>
        queryClient.invalidateQueries({ queryKey: keys.lists }),
      )
    }

    return () => {
      channel.unbind_all()
      pusher.unsubscribe(pusherChannels.chat(chatId))
      clearTimeout(typingTimeoutRef.current)
    }
  }, [chatId])

  return { otherPartyTyping, setOtherPartyTyping, typingTimeoutRef }
}
