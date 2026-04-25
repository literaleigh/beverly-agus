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
  VerifiedIcon,
  WifiIcon,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Shower2Icon } from '@/components/icons/shower-2'

export type Amenity = {
  name: string
  label: string
  icon: LucideIcon
}

export const amenities: Amenity[] = [
  { name: 'verified', label: 'Verified', icon: VerifiedIcon },
  { name: 'aircon', label: 'Aircon', icon: AirVentIcon },
  { name: 'wifi', label: 'Wifi', icon: WifiIcon },
  { name: 'cctv', label: 'CCTV', icon: CctvIcon },
  { name: 'school', label: 'School', icon: SchoolIcon },
  { name: 'eatery', label: 'Eatery', icon: CookingPotIcon },
  { name: 'kitchen', label: 'Kitchen', icon: HeaterIcon },
  { name: 'pet_friendly', label: 'Pet Friendly', icon: PawPrintIcon },
  { name: 'grocery', label: 'Grocery', icon: ShoppingCartIcon },
  { name: 'church', label: 'Church', icon: ChurchIcon },
  { name: 'parking', label: 'Parking', icon: CircleParkingIcon },
  {
    name: 'convenience_store',
    label: 'Convenience Store',
    icon: ShoppingBasketIcon,
  },
  { name: 'gym', label: 'Gym', icon: DumbbellIcon },
  { name: 'hospital', label: 'Hospital', icon: HospitalIcon },
  { name: 'plaza', label: 'Plaza', icon: TreesIcon },
  { name: 'refrigerator', label: 'Refrigerator', icon: RefrigeratorIcon },
  { name: 'shower', label: 'Shower', icon: Shower2Icon as LucideIcon },
  { name: 'study_hub', label: 'Study Hub', icon: LibraryBigIcon },
]

export type AmenityName = (typeof amenities)[number]['name']

export const propertyTypes = [
  { value: 'boarding_house', label: 'Boarding House' },
  { value: 'apartment', label: 'Apartment' },
  { value: 'dormitory', label: 'Dormitory' },
] as const

export type PropertyTypeValue = (typeof propertyTypes)[number]['value']
