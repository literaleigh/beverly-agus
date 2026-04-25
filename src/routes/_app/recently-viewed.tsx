import { Suspense } from 'react'
import { z } from 'zod'
import { ArrowLeftIcon } from 'lucide-react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import {
  format,
  formatDistanceToNowStrict,
  isToday,
  isYesterday,
} from 'date-fns'
import { getAllRecentListingsQueryOptions } from '@/data/recent-listings.functions'
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import type { getRecentListings } from '@/data/recent-listings.server'

type RecentListing = Awaited<ReturnType<typeof getRecentListings>>[number]

function groupByDay(listings: RecentListing[]) {
  const groups = new Map<string, RecentListing[]>()
  for (const l of listings) {
    const key = format(l.viewedAt, 'yyyy-MM-dd')
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key)!.push(l)
  }
  return groups
}

function dayLabel(date: Date) {
  if (isToday(date)) return 'Today'
  if (isYesterday(date)) return 'Yesterday'
  return format(date, 'MMMM d')
}

export const Route = createFileRoute('/_app/recently-viewed')({
  validateSearch: z.object({ from: z.string().optional() }),
  component: RouteComponent,
  loader: async ({ context: { queryClient } }) => {
    await queryClient.ensureQueryData(getAllRecentListingsQueryOptions)
  },
})

function RouteComponent() {
  const { from } = Route.useSearch()

  return (
    <div className="flex w-full flex-col gap-y-6 px-4 py-6">
      <div className="flex items-center gap-x-0.5">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/favorites" search={{ from }}>
            <ArrowLeftIcon className="size-5" />
          </Link>
        </Button>
        <h1 className="text-2xl font-semibold">Recently Viewed</h1>
      </div>
      <Suspense fallback={<RecentGridSkeleton />}>
        <RecentGrid />
      </Suspense>
    </div>
  )
}

function RecentGrid() {
  const { data: listings } = useSuspenseQuery(getAllRecentListingsQueryOptions)

  if (listings.length === 0) {
    return (
      <p className="text-muted-foreground py-16 text-center">
        No recently viewed listings.
      </p>
    )
  }

  const groups = groupByDay(listings)

  return (
    <div className="flex flex-col gap-y-8">
      {[...groups.entries()].map(([date, items]) => (
        <section key={date}>
          <h2 className="mb-3 text-xl font-medium">
            {dayLabel(items[0].viewedAt)}
          </h2>
          <div className="grid grid-cols-4 gap-4">
            {items.map((l) => (
              <Link
                key={l.id}
                viewTransition
                to="/listing/$slug"
                params={{ slug: l.slug }}
              >
                <RecentListingCard {...l} />
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

function RecentListingCard({ id, name, images, viewedAt }: RecentListing) {
  const src = images?.[0] ?? undefined

  return (
    <Card
      size="sm"
      className="translate-y-0 opacity-100 shadow-none dark:ring-0 starting:translate-y-10 starting:opacity-0"
    >
      <img
        style={{ viewTransitionName: id }}
        className="aspect-video w-full object-cover"
        src={src}
        alt={name}
      />
      <CardHeader>
        <div className="flex min-w-0 flex-1">
          <CardTitle className="truncate text-sm">{name}</CardTitle>
        </div>
        <CardDescription className="truncate">
          {formatDistanceToNowStrict(viewedAt, { addSuffix: true })}
        </CardDescription>
      </CardHeader>
    </Card>
  )
}

function RecentGridSkeleton() {
  return (
    <div className="grid grid-cols-4 gap-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <Skeleton key={i} className="aspect-3/4 rounded-xl" />
      ))}
    </div>
  )
}
