import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { z } from 'zod'
import { Suspense } from 'react'
import { FilterXIcon, HomeIcon, SquareDashedIcon } from 'lucide-react'
import { searchListingsQueryOptions } from '@/data/listings.functions'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { Button } from '@/components/ui/button'
import { SearchListingCard } from './-components/search-listing-card'
import { SearchFilterPanel } from './-components/search-filter-panel'

export const Route = createFileRoute('/_app/search/')({
  validateSearch: z.object({
    q: z.string().default(''),
    from: z.string().optional(),
    minPrice: z.number().optional(),
    maxPrice: z.number().optional(),
    propertyTypes: z.array(z.string()).default([]),
    amenities: z.array(z.string()).default([]),
    verified: z.boolean().default(false),
  }),
  loaderDeps: ({ search }) => ({
    q: search.q,
    minPrice: search.minPrice,
    maxPrice: search.maxPrice,
    propertyTypes: search.propertyTypes,
    amenities: search.amenities,
    verified: search.verified,
  }),
  loader: async ({
    context: { queryClient },
    deps: { q, minPrice, maxPrice, propertyTypes, amenities, verified },
  }) => {
    await queryClient.ensureQueryData(
      searchListingsQueryOptions({
        query: q,
        minPrice,
        maxPrice,
        propertyTypes,
        amenities,
        verified,
      }),
    )
  },
  component: RouteComponent,
})

function RouteComponent() {
  const { q } = Route.useSearch()

  return (
    <div className="absolute inset-0 flex overflow-hidden">
      <SearchFilterPanel />
      <div className="flex-1 overflow-y-auto p-6">
        <Suspense>
          <SearchResults q={q} />
        </Suspense>
      </div>
    </div>
  )
}

function SearchResults({ q }: { q: string }) {
  const { minPrice, maxPrice, propertyTypes, amenities, verified } =
    Route.useSearch()
  const navigate = useNavigate()
  const { data: results = [] } = useSuspenseQuery(
    searchListingsQueryOptions({
      query: q,
      minPrice,
      maxPrice,
      propertyTypes,
      amenities,
      verified,
    }),
  )

  return (
    <div className="space-y-4">
      <p className="text-muted-foreground text-sm">
        {results.length} result{results.length !== 1 ? 's' : ''}
        {q.trim().length > 0 ? <> for &ldquo;{q}&rdquo;</> : null}
        {(minPrice !== undefined || maxPrice !== undefined) && (
          <>
            {' '}
            &middot; ₱{(minPrice ?? 0).toLocaleString()} – ₱
            {(maxPrice ?? 20000).toLocaleString()}
          </>
        )}
      </p>
      {results.length === 0 && (
        <Empty className="h-96">
          <EmptyHeader className="max-w-md">
            <EmptyMedia variant="icon">
              <SquareDashedIcon />
            </EmptyMedia>
            <EmptyTitle>No Listings Found</EmptyTitle>
            <EmptyDescription>
              {`We couldn't find any listings matching "${q}" or selected filters.`}
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent className="flex-row justify-center gap-2">
            <Button variant="outline" asChild>
              <Link to="/home">
                <HomeIcon data-icon="inline-start" />
                Browse All Listings
              </Link>
            </Button>
            <Button
              variant="outline"
              onClick={() =>
                navigate({
                  to: '/search',
                  search: (prev) => ({
                    ...prev,
                    minPrice: undefined,
                    maxPrice: undefined,
                    propertyTypes: [],
                    amenities: [],
                    verified: false,
                  }),
                })
              }
            >
              <FilterXIcon data-icon="inline-start" />
              Clear Filters
            </Button>
          </EmptyContent>
        </Empty>
      )}
      <div className="grid grid-cols-3 gap-4">
        {results.map((listing) => (
          <Link
            key={listing.id}
            viewTransition
            to="/listing/$slug"
            params={{ slug: listing.slug }}
          >
            <SearchListingCard {...listing} />
          </Link>
        ))}
      </div>
    </div>
  )
}
