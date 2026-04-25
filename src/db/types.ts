import type { Prettify } from 'better-auth'
import type { hostApplication, listing } from './schema'

export type VerifiedStatus = 'unverified' | 'semi_verified' | 'fully_verified'

export type VerificationStatus =
  | 'pending'
  | 'verified'
  | 'needs_revision'
  | 'revoked'

export type HostApplication = typeof hostApplication.$inferSelect

export type Listing = typeof listing.$inferSelect

export type SearchableListing = Pick<
  Listing,
  | 'id'
  | 'name'
  | 'address'
  | 'description'
  | 'propertyType'
  | 'price'
  | 'amenities'
>
export type FavedListing = Prettify<
  typeof listing.$inferSelect & {
    isFaved: boolean
    faveCount: number
    rating: number
    verifiedStatus: VerifiedStatus
  }
>
