import { authRequestMiddleware } from '@/data/auth.functions'
import { createFileRoute } from '@tanstack/react-router'
import { pusherServer } from '@/lib/pusher.server'
import { pusherChannels } from '@/lib/pusher-channels'
import { db } from '@/db'
import { chat } from '@/db/schema'
import { and, eq, or } from 'drizzle-orm'

export const Route = createFileRoute('/api/pusher/auth')({
  server: {
    middleware: [authRequestMiddleware],
    handlers: {
      POST: async ({ request, context }) => {
        const user = context.user
        const body = await request.formData()
        const socketId = body.get('socket_id') as string
        const channelName = body.get('channel_name') as string

        const userMatch = channelName.match(/^presence-user\.(.+)$/)
        if (userMatch) {
          if (userMatch[1] === user.id) {
            return Response.json(
              pusherServer.authorizeChannel(socketId, channelName, {
                user_id: user.id,
                user_info: { name: user.name },
              }),
            )
          }
        }

        if (channelName === pusherChannels.app()) {
          return Response.json(
            pusherServer.authorizeChannel(socketId, channelName, {
              user_id: user.id,
              user_info: { name: user.name },
            }),
          )
        }

        const chatMatch = channelName.match(/^private-chat\.(.+)$/)
        if (chatMatch) {
          const chatId = chatMatch[1]
          const member = await db.query.chat.findFirst({
            where: and(
              eq(chat.id, chatId),
              or(eq(chat.hostId, user.id), eq(chat.tenantId, user.id)),
            ),
            columns: { id: true },
          })
          if (member) {
            return Response.json(
              pusherServer.authorizeChannel(socketId, channelName),
            )
          }
        }

        // INFO: Pusher docs don't require a specific error format for failed auth — any non-200 response will cause the subscription to fail on the client
        return new Response('Forbidden', { status: 403 })
      },
    },
  },
})
