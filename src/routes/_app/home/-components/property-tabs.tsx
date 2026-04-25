import { Suspense, useEffect, useRef, useState } from 'react'
import { FilterIcon } from 'lucide-react'
import { useSuspenseInfiniteQuery } from '@tanstack/react-query'
import {
  BuildingApartmentIcon,
  BuildingIcon,
  HouseLineIcon,
} from '@phosphor-icons/react'
import { Link } from '@tanstack/react-router'
import { SortSelect } from './sort-select'
import { ListingCard } from './listing-card'
import { ListingGridSkeleton } from './listing-grid-skeleton'
import { usePageContext } from './context'
import { EmptyListing } from './empty-listing'
import type { Icon as PhosphorIcon } from '@phosphor-icons/react'
import { propertyTypeEnum } from '@/db/schema/app'
import { Button } from '@/components/ui/button'
import { AdvancedFilterDialog } from './advanced-filter-dialog'
import { Separator } from '@/components/ui/separator'
import { Tabs as TabsPrimitive } from 'radix-ui'
import { Tabs, TabsContent, TabsList } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'
import { getListingsQueryOptions } from '@/data/listings.functions'

type PropertyType = (typeof propertyTypeEnum.enumValues)[number]

const propertyTypeObj: Record<
  PropertyType,
  { label: string; icon: PhosphorIcon }
> = {
  boarding_house: { label: 'Boarding House', icon: HouseLineIcon },
  apartment: { label: 'Apartment', icon: BuildingIcon },
  dormitory: { label: 'Dormitory', icon: BuildingApartmentIcon },
}

export function PropertyTabs() {
  const [filterOpen, setFilterOpen] = useState(false)

  return (
    <>
      <Tabs defaultValue="boarding_house">
        <TabsList
          variant="line"
          className="h-auto w-full justify-start gap-x-2 pb-2"
        >
          {propertyTypeEnum.enumValues.map((type) => {
            const { label, icon: Icon } = propertyTypeObj[type]
            return (
              <TabsButton key={type} value={type}>
                <Icon />
                {label}
              </TabsButton>
            )
          })}
          <Separator className="ml-auto h-9" orientation="vertical" />
          <Button
            variant="outline"
            className="hover:text-foreground! rounded-full shadow-none hover:bg-transparent!"
            onClick={() => setFilterOpen(true)}
          >
            <FilterIcon />
            Advanced filter
          </Button>
          <SortSelect />
        </TabsList>

        {propertyTypeEnum.enumValues.map((type) => (
          <TabsContent
            key={type}
            value={type}
            className="mt-6 grid grid-cols-4 gap-4"
          >
            <Suspense fallback={<ListingGridSkeleton />}>
              <ListingGrid propertyType={type} />
            </Suspense>
          </TabsContent>
        ))}
      </Tabs>

      <AdvancedFilterDialog open={filterOpen} onOpenChange={setFilterOpen} />
    </>
  )
}

function TabsButton({
  children,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger {...props} asChild>
      <Button
        variant="outline"
        className={cn(
          'hover:text-foreground! rounded-full shadow-none hover:bg-transparent!',
          'data-[state=active]:border-primary/25! data-[state=active]:bg-primary/10! data-[state=active]:text-primary! data-[state=active]:hover:bg-primary/20!',
        )}
      >
        {children}
      </Button>
    </TabsPrimitive.Trigger>
  )
}

type ListingGridProps = {
  propertyType: PropertyType
}

function ListingGrid({ propertyType }: ListingGridProps) {
  const { activeAmenities, activeSort, sortDirection } = usePageContext()
  const sentinelRef = useRef<HTMLDivElement>(null)

  const { data, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useSuspenseInfiniteQuery(
      getListingsQueryOptions({
        activeSort: activeSort.value,
        propertyType,
        sortDirection,
        activeAmenities,
      }),
    )

  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage()
        }
      },
      { threshold: 0.1 },
    )

    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [hasNextPage, isFetchingNextPage, fetchNextPage])

  const listings = data.pages.flat()

  return (
    <>
      {listings.map((l) => (
        <Link
          key={
            l.id + activeSort.value + sortDirection + activeAmenities.join(',')
          }
          viewTransition
          to="/listing/$slug"
          params={{ slug: l.slug }}
        >
          <ListingCard {...l} />
        </Link>
      ))}
      {isFetchingNextPage && <ListingGridSkeleton />}
      <div className="col-span-full" ref={sentinelRef} />
      <EmptyListing hidden={listings.length !== 0} />
    </>
  )
}
