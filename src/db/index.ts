import { drizzle } from 'drizzle-orm/postgres-js'
import * as schema from './schema'
import { env } from '@/env/server'
import postgres from 'postgres'

const client = postgres(env.DATABASE_URL, { idle_timeout: 5 })
export const db = drizzle(client, { schema, casing: 'snake_case' })
