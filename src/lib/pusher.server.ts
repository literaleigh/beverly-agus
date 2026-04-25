import { env } from '@/env/server'
import Pusher from 'pusher'

export const pusherServer = new Pusher({
  useTLS: true,
  appId: env.SOCKUDO_APP_ID,
  key: env.SOCKUDO_APP_KEY,
  secret: env.SOCKUDO_APP_SECRET,
  host: env.SOCKUDO_HOST,
  port: env.SOCKUDO_PORT,
})
