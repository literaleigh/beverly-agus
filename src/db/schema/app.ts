import { createId } from '@paralleldrive/cuid2'
import { relations, sql } from 'drizzle-orm'
import {
  integer,
  json,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core'
import { user } from './auth'

export type Amenities = {
  wifi: boolean
  aircon: boolean
  cctv: boolean
  school: boolean
  kitchen: boolean
  eatery: boolean
  pet_friendly: boolean
  grocery: boolean
  church: boolean
  convenience_store: boolean
  parking: boolean
  gym: boolean
  hospital: boolean
  plaza: boolean
  refrigerator: boolean
  shower: boolean
  study_hub: boolean
}

export const propertyTypeEnum = pgEnum('property_type', [
  'boarding_house',
  'apartment',
  'dormitory',
])

export const verificationStatusEnum = pgEnum('verification_status', [
  'pending',
  'verified',
  'needs_revision',
  'revoked',
])

export const hostApplicationStatusEnum = pgEnum('host_application_status', [
  'pending',
  'approved',
  'rejected',
])

export const listing = pgTable('listing', {
  id: text()
    .primaryKey()
    .$defaultFn(() => createId()),
  hostId: text()
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  name: text().notNull(),
  slug: text().notNull().unique(),
  propertyType: propertyTypeEnum().notNull(),
  images: text().array(),
  address: text().notNull(),
  description: text().notNull(),
  amenities: json().$type<Amenities>().notNull(),
  price: integer().notNull(),
  createdAt: timestamp().defaultNow().notNull(),
  updatedAt: timestamp()
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
})

export const favedListing = pgTable(
  'faved_listing',
  {
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    listingId: text()
      .notNull()
      .references(() => listing.id, { onDelete: 'cascade' }),
    createdAt: timestamp().defaultNow().notNull(),
    deletedAt: timestamp(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.listingId] })],
)

export const recentListing = pgTable(
  'recent_listing',
  {
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    listingId: text()
      .notNull()
      .references(() => listing.id, { onDelete: 'cascade' }),
    viewedAt: timestamp().defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.listingId] })],
)

export const listingVerification = pgTable('listing_verification', {
  id: text()
    .primaryKey()
    .$defaultFn(() => createId()),
  listingId: text()
    .notNull()
    .references(() => listing.id, { onDelete: 'cascade' }),
  status: verificationStatusEnum().notNull().default('pending'),
  reviewedBy: text().references(() => user.id, { onDelete: 'set null' }),
  notes: text(),
  createdAt: timestamp().defaultNow().notNull(),
  expiresAt: timestamp()
    .notNull()
    .default(sql`NOW() + INTERVAL '1 month'`),
})

export const listingRating = pgTable(
  'listing_rating',
  {
    listingId: text()
      .notNull()
      .references(() => listing.id, { onDelete: 'cascade' }),
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    rating: integer().notNull(),
    comment: text(),
    createdAt: timestamp().defaultNow().notNull(),
    updatedAt: timestamp()
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (t) => [primaryKey({ columns: [t.userId, t.listingId] })],
)

export const listingRelations = relations(listing, ({ one, many }) => ({
  host: one(user, { fields: [listing.hostId], references: [user.id] }),
  favs: many(favedListing),
  recents: many(recentListing),
  verifications: many(listingVerification),
  ratings: many(listingRating),
}))

export const favedListingRelations = relations(favedListing, ({ one }) => ({
  user: one(user, { fields: [favedListing.userId], references: [user.id] }),
  listing: one(listing, {
    fields: [favedListing.listingId],
    references: [listing.id],
  }),
}))

export const recentListingRelations = relations(recentListing, ({ one }) => ({
  user: one(user, { fields: [recentListing.userId], references: [user.id] }),
  listing: one(listing, {
    fields: [recentListing.listingId],
    references: [listing.id],
  }),
}))

export const listingRatingRelations = relations(listingRating, ({ one }) => ({
  listing: one(listing, {
    fields: [listingRating.listingId],
    references: [listing.id],
  }),
  user: one(user, { fields: [listingRating.userId], references: [user.id] }),
}))

export const hostApplication = pgTable('host_application', {
  id: text()
    .primaryKey()
    .$defaultFn(() => createId()),
  userId: text()
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  status: hostApplicationStatusEnum().notNull().default('pending'),
  idImageKey: text().notNull(),
  rejectionReason: text(),
  reviewedBy: text().references(() => user.id, { onDelete: 'set null' }),
  reviewedAt: timestamp(),
  createdAt: timestamp().defaultNow().notNull(),
})

export const listingVerificationRelations = relations(
  listingVerification,
  ({ one }) => ({
    listing: one(listing, {
      fields: [listingVerification.listingId],
      references: [listing.id],
    }),
    reviewer: one(user, {
      fields: [listingVerification.reviewedBy],
      references: [user.id],
    }),
  }),
)

export const hostApplicationRelations = relations(
  hostApplication,
  ({ one }) => ({
    user: one(user, {
      fields: [hostApplication.userId],
      references: [user.id],
      relationName: 'host_application_user',
    }),
    reviewer: one(user, {
      fields: [hostApplication.reviewedBy],
      references: [user.id],
      relationName: 'host_application_reviewer',
    }),
  }),
)

// Chats
export const chat = pgTable(
  'chat',
  {
    id: text()
      .primaryKey()
      .$defaultFn(() => createId()),
    tenantId: text()
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    hostId: text()
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    listingId: text()
      .notNull()
      .references(() => listing.id, { onDelete: 'cascade' }),
    createdAt: timestamp().defaultNow().notNull(),
    updatedAt: timestamp()
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (t) => [uniqueIndex('chat_tenant_host_idx').on(t.tenantId, t.hostId)],
)

export const message = pgTable('message', {
  id: text()
    .primaryKey()
    .$defaultFn(() => createId()),
  chatId: text()
    .notNull()
    .references(() => chat.id, { onDelete: 'cascade' }),
  senderId: text()
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  content: text().notNull(),
  readAt: timestamp(),
  createdAt: timestamp().defaultNow().notNull(),
  updatedAt: timestamp()
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
})

export const chatRelations = relations(chat, ({ one, many }) => ({
  tenant: one(user, {
    fields: [chat.tenantId],
    references: [user.id],
    relationName: 'chat_tenant',
  }),
  host: one(user, {
    fields: [chat.hostId],
    references: [user.id],
    relationName: 'chat_host',
  }),
  listing: one(listing, {
    fields: [chat.listingId],
    references: [listing.id],
  }),
  messages: many(message),
}))

export const messageRelations = relations(message, ({ one }) => ({
  chat: one(chat, {
    fields: [message.chatId],
    references: [chat.id],
  }),
  sender: one(user, {
    fields: [message.senderId],
    references: [user.id],
  }),
}))
