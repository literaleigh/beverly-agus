import {
  BadgeXIcon,
  CalendarPlus2Icon,
  HeartIcon,
  MapPinIcon,
  PhilippinePesoIcon,
  StarIcon,
  VerifiedIcon,
} from 'lucide-react'
import { format, formatDistanceToNowStrict, differenceInYears } from 'date-fns'
import { useMutation } from '@tanstack/react-query'
import { usePageContext } from './context'
import type { Sort } from './sort-select'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Pill } from '@/components/kibo-ui/pill'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { toggleFaveFromListMutationOptions } from '@/data/listings.functions'

export type VerifiedStatus = 'unverified' | 'semi_verified' | 'fully_verified'

export type FavedListing = {
  id: string
  name: string
  address: string
  images: string[] | null
  price: number
  rating: number
  verifiedStatus: VerifiedStatus
  createdAt: Date
  isFaved: boolean
  faveCount: number
  propertyType: 'boarding_house' | 'apartment' | 'dormitory'
}

function prettyDate(date: Date) {
  return differenceInYears(new Date(), date) < 1
    ? formatDistanceToNowStrict(date, { addSuffix: true })
    : format(date, 'MMM d, yyyy')
}

export function ListingCard({
  name,
  rating,
  address,
  price,
  verifiedStatus,
  createdAt,
  id,
  propertyType,
  isFaved,
  faveCount,
  images,
}: FavedListing) {
  const { activeSort, activeAmenities, sortDirection } = usePageContext()

  const toggleFaveMutation = useMutation(
    toggleFaveFromListMutationOptions({
      activeAmenities,
      activeSort: activeSort.value,
      sortDirection,
      propertyType,
    }),
  )

  const src = images?.[0] ?? undefined

  return (
    <Card
      size="sm"
      className="translate-y-0 opacity-100 shadow-none delay-[calc(50ms*(mod(sibling-index()-1,8)+1))] duration-500 ease-out motion-safe:transition-[transform_opacity] dark:ring-0 starting:translate-y-10 starting:opacity-0"
    >
      <img
        style={{ viewTransitionName: id }}
        className="aspect-video w-full object-cover"
        src={src}
        alt={name}
      />
      <CardHeader>
        <div className="flex min-w-0 flex-1 gap-y-2">
          <CardTitle className="truncate text-sm">{name}</CardTitle>
          <h2 className="ml-auto inline-flex items-center gap-x-1 leading-none">
            <StarIcon
              className={cn(
                'inline size-4 fill-current',
                activeSort.value === 'rating' && 'text-yellow-300',
              )}
            />
            {rating.toFixed(1)}
          </h2>
        </div>
        <CardDescription className="flex min-w-0 items-center gap-x-1">
          <MapPinIcon className="inline size-3.5 shrink-0" />
          <p className="truncate">{address}</p>
        </CardDescription>
      </CardHeader>
      <CardContent className="flex gap-x-1">
        <ListingPills
          activeSort={activeSort}
          faveCount={faveCount}
          createdDate={prettyDate(createdAt)}
          verifiedStatus={verifiedStatus}
        />
        <Button
          variant="outline"
          size="icon"
          onClick={(e) => {
            e.preventDefault()
            toggleFaveMutation.mutate(id)
          }}
          className={cn(
            'text-muted-foreground ml-auto rounded-full shadow-none dark:border-none',
            isFaved &&
              'border-none bg-rose-500/10! hover:bg-rose-500/20! dark:bg-rose-400/10! dark:hover:bg-rose-400/20! [&_svg]:fill-rose-500 [&_svg]:text-rose-500 dark:[&_svg]:fill-rose-400 dark:[&_svg]:text-rose-400',
          )}
        >
          <HeartIcon />
        </Button>
      </CardContent>
      <CardFooter className="flex justify-between">
        <p
          className={cn(
            'flex items-center',
            activeSort.value === 'price' && 'text-primary font-bold',
          )}
        >
          <PhilippinePesoIcon className="size-4" />
          {price.toFixed(0)}
        </p>
        <p className="text-muted-foreground">per month</p>
      </CardFooter>
    </Card>
  )
}

type ListingPillsProps = {
  activeSort: Sort
  verifiedStatus: VerifiedStatus
  createdDate: string
  faveCount: number
}

function ListingPills({
  activeSort,
  verifiedStatus,
  createdDate,
  faveCount,
}: ListingPillsProps) {
  return (
    <>
      {activeSort.value === 'verified_status' && (
        <Pill
          variant="outline"
          className={cn(
            'h-9',
            verifiedStatus !== 'unverified' &&
              'text-primary bg-primary/20 border-none',
          )}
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
      )}

      {activeSort.value === 'newest' && (
        <Pill
          variant="outline"
          className="text-primary bg-primary/20 h-9 border-none"
        >
          <CalendarPlus2Icon className="size-4!" />
          {createdDate}
        </Pill>
      )}

      {(activeSort.value === 'price' || activeSort.value === 'rating') && (
        <Pill variant="outline" className="h-9">
          <HeartIcon className="size-4!" />
          {faveCount}
        </Pill>
      )}
    </>
  )
}
