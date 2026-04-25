import { reset, seed } from 'drizzle-seed'
import { faker } from '@faker-js/faker'
import { subYears, addDays } from 'date-fns'
import { db } from '.'
import * as schema from './schema'
import type { Amenities } from './schema/app'
import { auth } from '@/lib/auth'
import { env } from '@/env/server'

const amenityKeys: (keyof Amenities)[] = [
  'wifi',
  'aircon',
  'cctv',
  'school',
  'kitchen',
  'eatery',
  'pet_friendly',
  'grocery',
  'church',
  'convenience_store',
  'parking',
  'gym',
  'hospital',
  'plaza',
  'refrigerator',
  'shower',
  'study_hub',
]

const amenityPresets: Amenities[] = Array.from(
  { length: 20 },
  () =>
    Object.fromEntries(
      amenityKeys.map((k) => [k, Math.random() > 0.5]),
    ) as Amenities,
)

const imagePresets: string[][] = Array.from({ length: 20 }, () =>
  Array.from({ length: faker.number.int({ min: 3, max: 5 }) }, () =>
    faker.image.urlPicsumPhotos({
      width: 800,
      height: 600,
      grayscale: false,
      blur: 0,
    }),
  ),
)

const main = async () => {
  console.log('🌱 Seeding database...')
  const now = new Date()
  const oneYearAgo = subYears(now, 1)
  const thirtyDaysFromNow = addDays(now, 30)

  const {
    user,
    account,
    listing,
    favedListing,
    listingRating,
    listingVerification,
    propertyTypeEnum,
    verificationStatusEnum,
  } = schema

  await reset(db, schema)
  await seed(db, {
    user,
    account,
    listing,
    favedListing,
    listingRating,
    listingVerification,
  }).refine((f) => ({
    user: {
      columns: {
        id: f.uuid(),
        name: f.fullName(),
        email: f.email(),
        address: f.streetAddress(),
        phone: f.phoneNumber(),
        emailVerified: f.boolean(),
        createdAt: f.date({ minDate: oneYearAgo, maxDate: now }),
        updatedAt: f.date({ minDate: oneYearAgo, maxDate: now }),
        role: f.weightedRandom([
          { value: f.default({ defaultValue: 'user' }), weight: 0.9 },
          { value: f.default({ defaultValue: 'admin' }), weight: 0.1 },
        ]),
        image: f.default({ defaultValue: null }),
        banned: f.default({ defaultValue: false }),
        banReason: f.default({ defaultValue: null }),
        banExpires: f.default({ defaultValue: null }),
      },
      count: 100,
      with: {
        account: 1,
      },
    },
    account: {
      columns: {
        id: f.uuid(),
        password: f.string(),
        providerId: f.valuesFromArray({
          values: ['credential', 'google', 'facebook'],
        }),
        scope: f.valuesFromArray({ values: ['email', 'email profile'] }),
        accessToken: f.string(),
        refreshToken: f.string(),
        idToken: f.string(),
        accessTokenExpiresAt: f.date({
          minDate: now,
          maxDate: thirtyDaysFromNow,
        }),
        refreshTokenExpiresAt: f.date({
          minDate: now,
          maxDate: thirtyDaysFromNow,
        }),
        updatedAt: f.date({ minDate: oneYearAgo, maxDate: now }),
        createdAt: f.date({ minDate: oneYearAgo, maxDate: now }),
      },
    },
    listing: {
      count: 50,
      columns: {
        id: f.uuid(),
        slug: f.string({ isUnique: true }),
        name: f.companyName(),
        propertyType: f.valuesFromArray({
          values: [...propertyTypeEnum.enumValues],
        }),
        images: f.weightedRandom(
          imagePresets.map((preset) => ({
            value: f.default({
              defaultValue: preset,
              arraySize: preset.length,
            }),
            weight: 0.05,
          })),
        ),
        amenities: f.weightedRandom(
          amenityPresets.map((preset) => ({
            value: f.default({ defaultValue: preset }),
            weight: 0.05,
          })),
        ),
        price: f.int({ minValue: 1000, maxValue: 20000 }),
        address: f.streetAddress(),
        description: f.loremIpsum(),
        createdAt: f.date({ minDate: oneYearAgo, maxDate: now }),
        updatedAt: f.date({ minDate: oneYearAgo, maxDate: now }),
      },
      with: {
        listingVerification: 1,
        listingRating: 2,
      },
    },
    listingRating: {
      columns: {
        rating: f.int({ minValue: 1, maxValue: 5 }),
        comment: f.loremIpsum({ sentencesCount: 2 }),
        createdAt: f.date({ minDate: oneYearAgo, maxDate: now }),
        updatedAt: f.date({ minDate: oneYearAgo, maxDate: now }),
      },
    },
    listingVerification: {
      columns: {
        id: f.uuid(),
        status: f.valuesFromArray({
          values: [...verificationStatusEnum.enumValues],
        }),
        notes: f.loremIpsum({ sentencesCount: 1 }),
        createdAt: f.date({ minDate: oneYearAgo, maxDate: now }),
      },
    },
  }))

  const { generateId } = await auth.$context
  const userId = generateId({ model: 'user' }) || ''

  await db.insert(schema.user).values({
    id: userId,
    email: env.ADMIN_EMAIL,
    name: env.ADMIN_NAME,
    emailVerified: true,
    role: 'admin',
    createdAt: new Date(),
    updatedAt: new Date(),
  })

  await db.insert(schema.account).values({
    id: generateId({ model: 'account' }) || '',
    userId,
    accountId: userId,
    providerId: 'credential',
    password: env.ADMIN_PASSWORD_HASH,
    createdAt: new Date(),
    updatedAt: new Date(),
  })

  console.log('✅ Done.')
}

main().catch(console.error)
