import { Suspense } from 'react'
import { z } from 'zod'
import {
  ArrowLeftIcon,
  HeartCrack,
  MapPinIcon,
  StarIcon,
  XIcon,
} from 'lucide-react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useMutation, useSuspenseQuery } from '@tanstack/react-query'
import {
  getFavoritesQueryOptions,
  toggleFaveFromFavoritesMutationOptions,
} from '@/data/listing-favorites.functions'
import { getRecentListingsPreviewQueryOptions } from '@/data/recent-listings.functions'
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
import type { FavedListing } from '@/db/types'
import type { getRecentListings } from '@/data/recent-listings.server'

type RecentListing = Awaited<ReturnType<typeof getRecentListings>>[number]

export const Route = createFileRoute('/_app/favorites/')({
  validateSearch: z.object({ from: z.string().optional() }),
  loader: async ({ context: { queryClient } }) => {
    await Promise.all([
      queryClient.ensureQueryData(getFavoritesQueryOptions),
      queryClient.ensureQueryData(getRecentListingsPreviewQueryOptions),
    ])
  },
  component: RouteComponent,
})

function RouteComponent() {
  const { from } = Route.useSearch()

  return (
    <div className="flex w-full flex-col gap-y-6 px-4 py-6">
      <div className="flex items-center gap-x-0.5">
        <Button variant="ghost" size="icon" asChild>
          <Link to={from ?? '/home'}>
            <ArrowLeftIcon className="size-5" />
          </Link>
        </Button>
        <h1 className="text-2xl font-semibold">Favorites</h1>
      </div>
      <Suspense fallback={<FavoritesGridSkeleton />}>
        <FavoritesGrid />
      </Suspense>
    </div>
  )
}

function FavoritesGrid() {
  const { from } = Route.useSearch()
  const { data: listings } = useSuspenseQuery(getFavoritesQueryOptions)
  const { data: recentListings } = useSuspenseQuery(
    getRecentListingsPreviewQueryOptions,
  )

  if (listings.length === 0 && recentListings.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <HeartCrack />
          </EmptyMedia>
          <EmptyTitle>No favorites yet</EmptyTitle>
          <EmptyDescription>
            Start exploring listings to save your favorites.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button asChild variant="outline" size="sm">
            <Link to="/home">
              <ArrowLeftIcon />
              Browse listings
            </Link>
          </Button>
        </EmptyContent>
      </Empty>
    )
  }

  return (
    <div className="grid grid-cols-4 gap-4">
      {recentListings.length > 0 && (
        <Link to="/recently-viewed" search={{ from }} viewTransition>
          <RecentlyViewedCard listings={recentListings} />
        </Link>
      )}
      {listings.map((l) => (
        <Link
          key={l.id}
          viewTransition
          to="/listing/$slug"
          params={{ slug: l.slug }}
        >
          <FavoriteListingCard {...l} />
        </Link>
      ))}
    </div>
  )
}

function RecentlyViewedCard({ listings }: { listings: RecentListing[] }) {
  const previews = listings.slice(0, 4)

  return (
    <Card
      size="sm"
      className="h-full translate-y-0 opacity-100 shadow-none has-[>div:first-child]:pt-0 dark:ring-0 starting:translate-y-10 starting:opacity-0"
    >
      <div className="grid aspect-video grid-cols-2 grid-rows-2 gap-0.5 overflow-hidden rounded-t-[inherit]">
        {previews.map((l, i) => (
          <img
            key={i}
            src={l.images?.[0] ?? undefined}
            className="size-full object-cover"
            alt={l.name}
          />
        ))}
      </div>
      <CardHeader>
        <div className="flex min-w-0 flex-1 gap-y-2">
          <CardTitle className="truncate text-sm">Recently Viewed</CardTitle>
        </div>
        <CardDescription className="truncate">
          Browse your history
        </CardDescription>
      </CardHeader>
    </Card>
  )
}

function FavoriteListingCard({
  id,
  name,
  address,
  images,
  rating,
}: FavedListing) {
  const toggleFaveMutation = useMutation(toggleFaveFromFavoritesMutationOptions)
  const src = images?.[0] ?? undefined

  return (
    <Card
      size="sm"
      className="relative translate-y-0 opacity-100 shadow-none dark:ring-0 starting:translate-y-10 starting:opacity-0"
    >
      <img
        style={{ viewTransitionName: id }}
        className="aspect-video w-full object-cover"
        src={src}
        alt={name}
      />
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={(e) => {
          e.preventDefault()
          toggleFaveMutation.mutate(id)
        }}
        className="absolute top-2 right-2 z-10 rounded-full shadow-none"
      >
        <XIcon className="size-3.5" />
      </Button>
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
    </Card>
  )
}

function FavoritesGridSkeleton() {
  return (
    <div className="grid grid-cols-4 gap-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <Skeleton key={i} className="aspect-3/4 rounded-xl" />
      ))}
    </div>
  )
}
