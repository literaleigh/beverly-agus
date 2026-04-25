import {
  BadgeXIcon,
  MapPinIcon,
  PhilippinePesoIcon,
  StarIcon,
  VerifiedIcon,
} from 'lucide-react'
import { Pill } from '@/components/kibo-ui/pill'
import { cn } from '@/lib/utils'
import type { VerifiedStatus } from '@/db/types'

export function ListingHeader({
  name,
  verifiedStatus,
  address,
  rating,
  price,
}: {
  name: string
  verifiedStatus: VerifiedStatus
  address: string
  rating: number
  price: number
}) {
  return (
    <div className="flex flex-col gap-y-2">
      <span className="flex items-center gap-2">
        <h2 className="line-clamp-2 text-3xl font-semibold">{name}</h2>
        <Pill
          variant="outline"
          className={cn(
            verifiedStatus !== 'unverified' &&
              'text-primary bg-primary/20 border-none',
          )}
        >
          {verifiedStatus === 'fully_verified' && (
            <VerifiedIcon className="size-4.5! fill-current stroke-white mix-blend-darken dark:stroke-black dark:mix-blend-lighten" />
          )}
          {verifiedStatus === 'semi_verified' && (
            <VerifiedIcon className="size-4!" />
          )}
          {verifiedStatus === 'unverified' && (
            <BadgeXIcon className="size-4!" />
          )}
        </Pill>
      </span>
      <div className="flex justify-start gap-6">
        <span className="flex items-center gap-x-1">
          <MapPinIcon aria-hidden="true" className="inline size-3.5 shrink-0" />
          <p className="max-w-md truncate text-sm">{address}</p>
        </span>
        <p
          className="flex items-center gap-x-1 leading-none font-bold"
          aria-label={`Rating: ${rating.toFixed(1)} out of 5 stars`}
        >
          <StarIcon
            aria-hidden="true"
            className="size-4 fill-current text-yellow-300"
          />
          {rating.toFixed(1)}
          <span className="text-muted-foreground text-xs leading-none">
            {' '}
            / 5
          </span>
        </p>
        <span className="ml-auto flex items-end gap-x-2">
          <p className="flex items-center text-2xl leading-none font-bold">
            <PhilippinePesoIcon className="size-4" />
            {price.toFixed(0)}
          </p>
          <p className="text-muted-foreground text-sm">per month</p>
        </span>
      </div>
    </div>
  )
}
