import { XIcon } from 'lucide-react'
import { usePageContext } from './context'
import { amenities } from '@/lib/listing-filters'
import type { AmenityName } from '@/lib/listing-filters'
import { Button } from '@/components/ui/button'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import type { LucideIcon } from 'lucide-react'

export type { AmenityName }

export function AmenitiesScrollArea() {
  const { activeAmenities, toggleActiveAmenities, clearAmenities } =
    usePageContext()

  const hasAmenities = activeAmenities.length !== 0

  return (
    <ScrollArea className="mask -mx-4 w-auto mask-r-from-98% mask-l-from-98% mask-origin-padding">
      <div className="flex w-max gap-x-2 px-4">
        <AmenityButton
          amenitiesAction={() => clearAmenities()}
          isActive={hasAmenities}
          disabled={!hasAmenities}
          icon={XIcon}
          label="Clear"
        />
        {amenities.map((a) => {
          const isActive = activeAmenities.includes(a.name)
          return (
            <AmenityButton
              key={a.name}
              isActive={isActive}
              amenitiesAction={() => toggleActiveAmenities(a.name)}
              icon={a.icon}
              label={a.label}
            />
          )
        })}
      </div>
      <ScrollBar hidden orientation="horizontal" />
    </ScrollArea>
  )
}

type AmenityButtonProps = {
  icon: LucideIcon
  label: string
  isActive: boolean
  amenitiesAction: () => void
  disabled?: boolean
}

function AmenityButton({
  icon: Icon,
  label,
  isActive,
  disabled,
  amenitiesAction,
}: AmenityButtonProps) {
  return (
    <Button
      onClick={() => amenitiesAction()}
      disabled={disabled}
      className={cn(
        'flex h-full min-w-18 flex-col py-2 font-semibold opacity-100 delay-[calc(25ms*sibling-index())] duration-500 motion-safe:transition-opacity starting:opacity-0',
        isActive && 'text-primary! hover:bg-primary/10!',
      )}
      variant="ghost"
    >
      <Icon className="size-6" />
      {label}
    </Button>
  )
}
