import { Skeleton } from '@/components/ui/skeleton'

export function ListingGridSkeleton() {
  return (
    <>
      {Array.from({ length: 8 }).map((_, i) => (
        <ListingCardSkeleton key={i} />
      ))}
    </>
  )
}

function ListingCardSkeleton() {
  return (
    <div className="bg-card ring-border space-y-4 rounded-xl pb-4 ring dark:ring-0">
      <Skeleton className="aspect-video h-auto w-full rounded-xl rounded-b-none" />
      <div className="space-y-2 px-4">
        <div className="flex justify-between">
          <Skeleton className="h-4.5 w-1/3 rounded-full" />
          <Skeleton className="h-4.5 w-1/6 rounded-full" />
        </div>
        <Skeleton className="h-4.5 w-1/2" />
      </div>
      <div className="space-y-2 px-4">
        <div className="flex gap-x-1">
          <Skeleton className="h-9 w-12 rounded-full" />
          <Skeleton className="h-9 w-12 rounded-full" />
          <Skeleton className="ml-auto size-9 rounded-full" />
        </div>
      </div>
      <Skeleton className="h-px w-full" />
      <div className="space-y-2 px-4">
        <div className="flex justify-between">
          <Skeleton className="h-5 w-1/6 rounded-full" />
          <Skeleton className="h-5 w-1/6 rounded-full" />
        </div>
      </div>
    </div>
  )
}
