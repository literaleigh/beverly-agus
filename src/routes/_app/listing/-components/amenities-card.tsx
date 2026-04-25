import {
  AirVentIcon,
  CalendarPlus2Icon,
  CctvIcon,
  ChurchIcon,
  CircleParkingIcon,
  CookingPotIcon,
  DumbbellIcon,
  HeaterIcon,
  HospitalIcon,
  LibraryBigIcon,
  PawPrintIcon,
  RefrigeratorIcon,
  SchoolIcon,
  ShoppingBasketIcon,
  ShoppingCartIcon,
  TreesIcon,
  VerifiedIcon,
  WifiIcon,
} from 'lucide-react'
import {
  BuildingApartmentIcon,
  BuildingIcon,
  HouseLineIcon,
} from '@phosphor-icons/react'
import type { LucideIcon } from 'lucide-react'
import type { Icon as PhosphorIcon } from '@phosphor-icons/react'
import type { Amenities } from '@/db/schema'
import type { VerifiedStatus } from '@/db/types'
import { listing as listingTable } from '@/db/schema'
import { Card, CardContent } from '@/components/ui/card'
import { Pill } from '@/components/kibo-ui/pill'
import { Shower2Icon } from '@/components/icons/shower-2'
import { prettyDate } from '@/lib/utils'

const propertyTypeEnum = listingTable.propertyType.enumValues

const amenitiesConfig: Record<
  keyof Amenities,
  { label: string; icon: LucideIcon }
> = {
  wifi: { label: 'Wifi', icon: WifiIcon },
  aircon: { label: 'Aircon', icon: AirVentIcon },
  cctv: { label: 'CCTV', icon: CctvIcon },
  school: { label: 'School', icon: SchoolIcon },
  kitchen: { label: 'Kitchen', icon: HeaterIcon },
  eatery: { label: 'Eatery', icon: CookingPotIcon },
  pet_friendly: { label: 'Pet Friendly', icon: PawPrintIcon },
  grocery: { label: 'Grocery', icon: ShoppingCartIcon },
  church: { label: 'Church', icon: ChurchIcon },
  convenience_store: { label: 'Convenience Store', icon: ShoppingBasketIcon },
  parking: { label: 'Parking', icon: CircleParkingIcon },
  gym: { label: 'Gym', icon: DumbbellIcon },
  hospital: { label: 'Hospital', icon: HospitalIcon },
  plaza: { label: 'Plaza', icon: TreesIcon },
  refrigerator: { label: 'Refrigerator', icon: RefrigeratorIcon },
  shower: { label: 'Shower', icon: Shower2Icon as LucideIcon },
  study_hub: { label: 'Study Hub', icon: LibraryBigIcon },
}

const propertyTypeConfig: Record<
  (typeof propertyTypeEnum)[number],
  { label: string; icon: PhosphorIcon }
> = {
  boarding_house: { label: 'Boarding House', icon: HouseLineIcon },
  apartment: { label: 'Apartment', icon: BuildingIcon },
  dormitory: { label: 'Dormitory', icon: BuildingApartmentIcon },
}

export function AmenitiesCard({
  propertyType,
  createdAt,
  verifiedStatus,
  amenities,
}: {
  propertyType: (typeof propertyTypeEnum)[number]
  createdAt: Date
  verifiedStatus: VerifiedStatus
  amenities: Amenities
}) {
  const PropertyIcon = propertyTypeConfig[propertyType].icon

  return (
    <div className="flex flex-col gap-y-2">
      <h3 className="text-xl font-semibold">What this place offers</h3>
      <Card size="sm" className="shadow-none dark:ring-0">
        <CardContent className="space-y-2 space-x-2">
          <Pill variant="outline">
            <PropertyIcon className="size-4!" />
            {propertyTypeConfig[propertyType].label}
          </Pill>
          <Pill variant="outline">
            <CalendarPlus2Icon className="size-4!" />
            {prettyDate(createdAt)}
          </Pill>
          <p className="mt-2 w-full px-1.5 text-lg font-semibold">Amenities</p>

          {verifiedStatus !== 'unverified' && (
            <Pill variant="outline">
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
            </Pill>
          )}
          {Object.entries(amenities)
            .filter(([, enabled]) => enabled)
            .map(([key]) => {
              const config = amenitiesConfig[key as keyof Amenities]
              return (
                <Pill key={key} variant="outline">
                  <config.icon className="size-4!" />
                  {config.label}
                </Pill>
              )
            })}
        </CardContent>
      </Card>
    </div>
  )
}
