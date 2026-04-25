import {
  HeartIcon,
  MapPinIcon,
  PhilippinePesoIcon,
  StarIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'

interface ListingCardProps {
  name: string
  address: string
  src: string
  rating?: number
  price?: number
  isFaved?: boolean
  onToggle?: () => void
}

export function ListingCard({
  name,
  address,
  src,
  rating,
  price,
  isFaved,
  onToggle,
}: ListingCardProps) {
  const showContent = isFaved !== undefined || onToggle !== undefined
  const showFooter = price != null

  return (
    <Card size="sm" className="shadow-none">
      <img className="aspect-video" src={src} alt={name} />
      <CardHeader>
        <div className="flex min-w-0 flex-1 gap-y-2">
          <CardTitle className="truncate text-sm">{name}</CardTitle>
          {rating != null && (
            <h2 className="ml-auto inline-flex items-center gap-x-1 leading-none">
              <StarIcon className="inline size-4 fill-current" />
              {rating.toFixed(1)}
            </h2>
          )}
        </div>
        <CardDescription className="flex min-w-0 items-center gap-x-1">
          <MapPinIcon className="inline size-3.5 shrink-0" />
          <p className="truncate">{address}</p>
        </CardDescription>
      </CardHeader>
      {showContent && (
        <CardContent className="flex gap-x-1">
          <Button
            variant="outline"
            size="icon"
            onClick={(e) => {
              e.preventDefault()
              onToggle?.()
            }}
            className={cn(
              'text-muted-foreground ml-auto rounded-full shadow-none dark:border-none',
              isFaved &&
                'border-none bg-rose-500/10! hover:bg-rose-500/20! dark:bg-rose-400/10! dark:hover:bg-rose-400/20! [&_svg]:fill-rose-500 [&_svg]:text-rose-500 dark:[&_svg]:fill-rose-400 dark:[&_svg]:text-rose-400',
            )}
          >
            <HeartIcon />
          </Button>
        </CardContent>
      )}
      {showFooter && (
        <>
          <Separator />
          <CardFooter className="flex justify-between">
            <p className="flex items-center">
              <PhilippinePesoIcon className="size-4" />
              {price.toFixed(0)}
            </p>
            <p className="text-muted-foreground">per month</p>
          </CardFooter>
        </>
      )}
    </Card>
  )
}
