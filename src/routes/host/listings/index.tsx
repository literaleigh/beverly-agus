import { Suspense } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { HomeIcon, MapPinIcon, PlusIcon } from 'lucide-react'
import { myListingsQueryOptions } from '@/data/listings.functions'
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import type { getListingsByHostId } from '@/data/listings.server'

type HostListing = Awaited<ReturnType<typeof getListingsByHostId>>[number]

export const Route = createFileRoute('/host/listings/')({
  loader: ({ context: { queryClient } }) =>
    queryClient.ensureQueryData(myListingsQueryOptions()),
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="@container/main flex flex-1 flex-col gap-2">
      <div className="flex flex-col gap-4 px-4 py-4 md:gap-6 md:py-6 lg:px-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Listings</h1>
          <Button asChild size="sm">
            <Link to="/host/listings/add">
              <PlusIcon />
              Add listing
            </Link>
          </Button>
        </div>
        <Suspense fallback={<ListingsGridSkeleton />}>
          <ListingsGrid />
        </Suspense>
      </div>
    </div>
  )
}

function ListingsGrid() {
  const { data: listings } = useSuspenseQuery(myListingsQueryOptions())

  if (listings.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <HomeIcon />
          </EmptyMedia>
          <EmptyTitle>No listings yet</EmptyTitle>
          <EmptyDescription>
            Add your first listing to get started.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button asChild variant="outline" size="sm">
            <Link to="/host/listings/add">Add listing</Link>
          </Button>
        </EmptyContent>
      </Empty>
    )
  }

  return (
    <div className="grid grid-cols-3 gap-4">
      {listings.map((l) => (
        <Link key={l.id} to="/host/listings/$slug" params={{ slug: l.slug }}>
          <ListingCard listing={l} />
        </Link>
      ))}
    </div>
  )
}

function ListingCard({ listing }: { listing: HostListing }) {
  const src = listing.images?.[0] ?? undefined

  return (
    <Card
      size="sm"
      className="translate-y-0 opacity-100 shadow-none dark:ring-0 starting:translate-y-10 starting:opacity-0"
    >
      <img
        className="aspect-video w-full object-cover"
        src={src}
        alt={listing.name}
      />
      <CardHeader>
        <CardTitle className="truncate text-sm">{listing.name}</CardTitle>
        <CardDescription className="flex items-center gap-x-1">
          <MapPinIcon className="size-3.5 shrink-0" />
          <p className="truncate">{listing.address}</p>
        </CardDescription>
      </CardHeader>
    </Card>
  )
}

function ListingsGridSkeleton() {
  return (
    <div className="grid grid-cols-3 gap-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className="aspect-3/4 rounded-xl" />
      ))}
    </div>
  )
}
