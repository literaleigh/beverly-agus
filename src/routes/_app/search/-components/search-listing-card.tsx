import {
  BadgeXIcon,
  MapPinIcon,
  PhilippinePesoIcon,
  StarIcon,
  VerifiedIcon,
} from 'lucide-react'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Pill } from '@/components/kibo-ui/pill'
import type { FavedListing } from '@/db/types'

type Props = Pick<
  FavedListing,
  'id' | 'name' | 'address' | 'images' | 'price' | 'rating' | 'verifiedStatus'
>

export function SearchListingCard({
  id,
  name,
  address,
  images,
  price,
  rating,
  verifiedStatus,
}: Props) {
  return (
    <Card size="sm" className="shadow-none dark:ring-0">
      <img
        style={{ viewTransitionName: id }}
        className="aspect-video w-full object-cover"
        src={images?.[0] ?? undefined}
        alt={name}
      />
      <CardHeader>
        <div className="flex min-w-0 flex-1 gap-y-2">
          <CardTitle className="truncate text-sm">{name}</CardTitle>
          <h2 className="ml-auto inline-flex items-center gap-x-1 leading-none">
            <StarIcon className="inline size-4 fill-current" />
            {rating.toFixed(1)}
          </h2>
        </div>
        <CardDescription className="flex min-w-0 items-center gap-x-1">
          <MapPinIcon className="inline size-3.5 shrink-0" />
          <p className="truncate">{address}</p>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Pill
          variant="outline"
          className={
            verifiedStatus !== 'unverified'
              ? 'text-primary bg-primary/20 h-9 border-none'
              : 'h-9'
          }
        >
          {verifiedStatus === 'fully_verified' && (
            <>
              <VerifiedIcon className="size-4.5! fill-current stroke-white mix-blend-darken dark:stroke-black dark:mix-blend-lighten" />
              Fully Verified
            </>
          )}
          {verifiedStatus === 'semi_verified' && (
            <>
              <VerifiedIcon className="size-4!" />
              Semi Verified
            </>
          )}
          {verifiedStatus === 'unverified' && (
            <>
              <BadgeXIcon className="size-4!" />
              Unverified
            </>
          )}
        </Pill>
      </CardContent>
      <CardFooter className="flex justify-between">
        <p className="flex items-center">
          <PhilippinePesoIcon className="size-4" />
          {price.toFixed(0)}
        </p>
        <p className="text-muted-foreground">per month</p>
      </CardFooter>
    </Card>
  )
}
