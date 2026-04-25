import { createAuthClient } from 'better-auth/react'
import {
  emailOTPClient,
  adminClient,
  anonymousClient,
  inferAdditionalFields,
} from 'better-auth/client/plugins'
import { ac, admin, user, host } from './permissions'
import type { auth } from './auth'

export const authClient = createAuthClient({
  plugins: [
    inferAdditionalFields<typeof auth>(),
    emailOTPClient(),
    anonymousClient(),
    adminClient({
      ac,
      roles: {
        admin,
        user,
        host,
      },
    }),
  ],
})
