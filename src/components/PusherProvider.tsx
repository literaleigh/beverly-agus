import { useEffect } from 'react'
import { getClientPusher } from '@/lib/pusher'
import { pusherChannels } from '@/lib/pusher-channels'
import { authClient } from '@/lib/auth-client'
import {
  addOnlineUser,
  removeOnlineUser,
  setOnlineUsers,
} from '@/stores/chat-store'
import { toast } from 'sonner'
import { useQueryClient } from '@tanstack/react-query'
import {
  getChatQueryOptions,
  getHostChatsQueryOptions,
  getTenantChatQueryOptions,
  markMessagesReadFn,
} from '@/data/chat.functions'
import { useParams } from '@tanstack/react-router'

export function PusherProvider({ children }: { children: React.ReactNode }) {
  const { data: session } = authClient.useSession()
  const userId = session?.user.id

  const hostChatId = useParams({
    from: '/host/chats/$id',
    select: ({ id }) => id,
    shouldThrow: false,
  })
  const tenantChatId = useParams({
    from: '/_app/chats/$id',
    select: ({ id }) => id,
    shouldThrow: false,
  })

  const queryClient = useQueryClient()

  // 1. App presence channel
  useEffect(() => {
    if (!userId) return

    const pusher = getClientPusher()
    const appChannel = pusher.subscribe(pusherChannels.app())

    appChannel.bind(
      'pusher:subscription_succeeded',
      (data: { members: Record<string, unknown> }) => {
        setOnlineUsers(data.members)
      },
    )
    appChannel.bind('pusher:member_added', (member: { id: string }) => {
      addOnlineUser(member.id)
    })
    appChannel.bind('pusher:member_removed', (member: { id: string }) => {
      removeOnlineUser(member.id)
    })

    return () => {
      appChannel.unbind_all()
      pusher.unsubscribe(pusherChannels.app())
    }
  }, [userId])

  // 2. Host new-message handler
  useEffect(() => {
    if (!userId) return

    const pusher = getClientPusher()
    const channel = pusher.subscribe(pusherChannels.user(userId))

    const handler = ({ chatId }: { chatId: string }) => {
      queryClient.invalidateQueries({
        queryKey: getHostChatsQueryOptions().queryKey,
      })
      if (chatId === hostChatId) {
        queryClient.invalidateQueries({
          queryKey: getChatQueryOptions(chatId).queryKey,
        })
        const socketId = pusher.connection.socket_id
        if (socketId) {
          markMessagesReadFn({ data: { chatId, socketId } }).then(() =>
            queryClient.invalidateQueries({
              queryKey: getHostChatsQueryOptions().queryKey,
            }),
          )
        }
      } else if (chatId !== tenantChatId) {
        toast('New message')
      }
    }

    channel.bind('new-message', handler)

    return () => {
      channel.unbind('new-message', handler)
      pusher.unsubscribe(pusherChannels.user(userId))
    }
  }, [userId, hostChatId, tenantChatId])

  // 3. Tenant new-message handler
  useEffect(() => {
    if (!userId) return

    const pusher = getClientPusher()
    const channel = pusher.subscribe(pusherChannels.user(userId))

    const handler = ({ chatId }: { chatId: string }) => {
      if (chatId === tenantChatId) {
        queryClient.invalidateQueries({
          queryKey: getTenantChatQueryOptions(chatId).queryKey,
        })
        const socketId = pusher.connection.socket_id
        if (socketId) {
          markMessagesReadFn({ data: { chatId, socketId } }).then(() =>
            queryClient.invalidateQueries({
              queryKey: getHostChatsQueryOptions().queryKey,
            }),
          )
        }
      } else if (chatId !== hostChatId) {
        toast('New message')
      }
    }

    channel.bind('new-message', handler)

    return () => {
      channel.unbind('new-message', handler)
      pusher.unsubscribe(pusherChannels.user(userId))
    }
  }, [userId, tenantChatId, hostChatId])

  return <>{children}</>
}
