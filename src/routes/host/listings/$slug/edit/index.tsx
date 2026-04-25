import { createFileRoute } from '@tanstack/react-router'
import { useStore } from '@tanstack/react-store'
import {
  BuildingApartmentIcon,
  BuildingIcon,
  HouseLineIcon,
} from '@phosphor-icons/react'
import {
  AirVentIcon,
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
  WifiIcon,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { editListingStore } from '@/store/edit-listing-store'
import type { PropertyTypeKey } from '@/data/listings.functions'
import type { Amenities } from '@/db/schema/app'
import {
  Field,
  FieldContent,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from '@/components/ui/field'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Checkbox } from '@/components/ui/checkbox'
import { Shower2Icon } from '@/components/icons/shower-2'

export const Route = createFileRoute('/host/listings/$slug/edit/')({
  component: RouteComponent,
})

type PropertyType = {
  name: PropertyTypeKey
  label: string
  description: string
  icon: React.ElementType
}

type AmenityItem = {
  name: keyof Amenities
  label: string
  icon: LucideIcon
}

type AmenityGroup = {
  label: string
  description: string
  items: Array<AmenityItem>
}

const propertyTypes: Array<PropertyType> = [
  {
    name: 'boarding_house',
    label: 'Boarding House',
    description:
      'A shared residential property with individual rooms for rent.',
    icon: HouseLineIcon,
  },
  {
    name: 'apartment',
    label: 'Apartment',
    description: 'A self-contained unit within a larger building complex.',
    icon: BuildingIcon,
  },
  {
    name: 'dormitory',
    label: 'Dormitory',
    description: 'A shared living space typically for students or workers.',
    icon: BuildingApartmentIcon,
  },
]

const amenityGroups: Array<AmenityGroup> = [
  {
    label: 'What comforts does your place offer?',
    description: 'Essentials that make daily living easier.',
    items: [
      { name: 'aircon', label: 'Aircon', icon: AirVentIcon },
      { name: 'pet_friendly', label: 'Pet Friendly', icon: PawPrintIcon },
      { name: 'cctv', label: 'CCTV', icon: CctvIcon },
      { name: 'parking', label: 'Parking', icon: CircleParkingIcon },
      { name: 'wifi', label: 'Wifi', icon: WifiIcon },
      { name: 'kitchen', label: 'Kitchen', icon: HeaterIcon },
      { name: 'refrigerator', label: 'Refrigerator', icon: RefrigeratorIcon },
      { name: 'shower', label: 'Shower', icon: Shower2Icon as LucideIcon },
    ],
  },
  {
    label: "What's around the area?",
    description: 'Places within walking distance.',
    items: [
      { name: 'school', label: 'School', icon: SchoolIcon },
      { name: 'gym', label: 'Gym', icon: DumbbellIcon },
      { name: 'plaza', label: 'Plaza', icon: TreesIcon },
      { name: 'study_hub', label: 'Study Hub', icon: LibraryBigIcon },
      { name: 'hospital', label: 'Hospital', icon: HospitalIcon },
      { name: 'church', label: 'Church', icon: ChurchIcon },
      { name: 'eatery', label: 'Eatery', icon: CookingPotIcon },
      { name: 'grocery', label: 'Grocery', icon: ShoppingCartIcon },
      {
        name: 'convenience_store',
        label: 'Convenience Store',
        icon: ShoppingBasketIcon,
      },
    ],
  },
]

function RouteComponent() {
  const selectedType = useStore(editListingStore, (s) => s.propertyType)
  const selectedAmenities = useStore(editListingStore, (s) => s.amenities)

  const activeProperty = propertyTypes.find((t) => t.name === selectedType)

  const setSelectedType = (type: PropertyTypeKey) => {
    editListingStore.setState((s) => ({ ...s, propertyType: type }))
  }

  const toggleAmenity = (name: keyof Amenities) => {
    editListingStore.setState((s) => ({
      ...s,
      amenities: s.amenities.includes(name)
        ? s.amenities.filter((t) => t !== name)
        : [...s.amenities, name],
    }))
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-y-8 py-4">
      <span>
        <h1 className="text-3xl font-bold">
          Tell your tenants what your place has to offer
        </h1>
        <p className="text-muted-foreground text-lg">
          Update your listing details
        </p>
      </span>
      <FieldGroup>
        <FieldSet className="gap-6!">
          <FieldLegend className="text-xl! font-bold" variant="label">
            What is the type of your Property
          </FieldLegend>
          <RadioGroup
            className="flex"
            value={selectedType ?? ''}
            onValueChange={(value) => setSelectedType(value as PropertyTypeKey)}
          >
            {propertyTypes.map((type) => (
              <FieldLabel key={type.name} htmlFor={type.name}>
                <Field orientation="horizontal">
                  <FieldContent className="gap-6 p-2">
                    <type.icon className="size-8" />
                    <FieldTitle className="text-lg">{type.label}</FieldTitle>
                  </FieldContent>
                  <RadioGroupItem value={type.name} id={type.name} />
                </Field>
              </FieldLabel>
            ))}
          </RadioGroup>
          <p className="text-muted-foreground text-sm">
            {activeProperty?.description ?? 'Select the type of your property'}
          </p>
        </FieldSet>
      </FieldGroup>
      {amenityGroups.map((group) => (
        <FieldGroup key={group.label}>
          <FieldSet className="gap-6!">
            <FieldLegend className="text-xl! font-bold" variant="label">
              {group.label}
            </FieldLegend>
            <div className="grid grid-cols-3 gap-4">
              {group.items.map((a) => (
                <FieldLabel key={a.name} htmlFor={`checkbox-${a.name}`}>
                  <Field orientation="horizontal">
                    <FieldContent className="gap-6 p-2">
                      <a.icon className="size-8" />
                      <FieldTitle className="text-lg leading-none">
                        {a.label}
                      </FieldTitle>
                    </FieldContent>
                    <Checkbox
                      checked={selectedAmenities.includes(a.name)}
                      onCheckedChange={() => toggleAmenity(a.name)}
                      id={`checkbox-${a.name}`}
                    />
                  </Field>
                </FieldLabel>
              ))}
            </div>
          </FieldSet>
        </FieldGroup>
      ))}
    </div>
  )
}
