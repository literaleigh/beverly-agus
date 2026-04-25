import { createFileRoute } from '@tanstack/react-router'
import { AmenitiesScrollArea } from './-components/amenities-scroll-area'
import { PageProvider } from './-components/context'
import { PropertyTabs } from './-components/property-tabs'
import { ScrollToTopButton } from './-components/scroll-to-top-button'
import { getListingsQueryOptions, sortEnum } from '@/data/listings.functions'
import { propertyTypeEnum } from '@/db/schema/app'

export const Route = createFileRoute('/_app/home/')({
  loader: async ({ context: { queryClient } }) => {
    await queryClient.ensureInfiniteQueryData(
      getListingsQueryOptions({
        activeAmenities: [],
        activeSort: sortEnum[0],
        sortDirection: 'desc',
        propertyType: propertyTypeEnum.enumValues[0],
      }),
    )
  },
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <PageProvider>
      <div className="flex min-w-0 flex-col gap-y-6 px-4 py-4">
        <AmenitiesScrollArea />
        <PropertyTabs />
        <ScrollToTopButton />
      </div>
    </PageProvider>
  )
}
