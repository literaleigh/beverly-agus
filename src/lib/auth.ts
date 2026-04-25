import { db } from '@/db'
import { sendVerifyEmailOTP, sendResetPasswordOTP } from '@/lib/email/utils'
import { betterAuth } from 'better-auth'
import { tanstackStartCookies } from 'better-auth/tanstack-start'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { emailOTP } from 'better-auth/plugins/email-otp'
import { admin as adminPlugin } from 'better-auth/plugins/admin'
import { ac, admin, user, host } from './permissions'
import { anonymous } from 'better-auth/plugins/anonymous'
import { autumn } from 'autumn-js/better-auth'
import { faker } from '@faker-js/faker'
import { env } from '@/env/server'

export const auth = betterAuth({
  user: {
    additionalFields: {
      upgradedAt: {
        type: 'date',
        required: false,
        input: false,
      },
      address: {
        type: 'string',
        required: false,
        input: true,
      },
      phone: {
        type: 'string',
        required: false,
        input: true,
      },
    },
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    customSyntheticUser: ({ coreFields, additionalFields, id }) => ({
      ...coreFields,
      role: 'user',
      banned: false,
      banReason: null,
      banExpires: null,
      ...additionalFields,
      id,
    }),
  },
  emailVerification: {
    sendOnSignIn: true,
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
  },
  socialProviders: {
    google: {
      clientId: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET,
    },
    facebook: {
      clientId: env.FACEBOOK_CLIENT_ID,
      clientSecret: env.FACEBOOK_CLIENT_SECRET,
    },
  },
  database: drizzleAdapter(db, {
    provider: 'pg',
  }),
  plugins: [
    tanstackStartCookies(),
    adminPlugin({
      ac,
      roles: {
        admin,
        user,
        host,
      },
    }),
    emailOTP({
      overrideDefaultEmailVerification: true,
      async sendVerificationOTP({ email, otp, type }) {
        if (type === 'email-verification') {
          sendVerifyEmailOTP({ to: email, otp })
        } else if (type === 'forget-password') {
          sendResetPasswordOTP({ to: email, otp })
        } else if (type === 'change-email') {
          // TODO: send change-email OTP (implement when account settings are built)
        }
      },
    }),
    anonymous({
      generateName: () => `${faker.word.adjective()}-${faker.animal.type()}`,
      emailDomainName: 'bevyfind.tech',
    }),
    autumn(),
  ],
  experimental: {
    joins: true,
  },
})
