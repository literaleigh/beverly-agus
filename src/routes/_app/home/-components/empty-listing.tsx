import { SquareDashedIcon } from 'lucide-react'
import { usePageContext } from './context'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { Button } from '@/components/ui/button'

type Props = {
  hidden: boolean
}

export function EmptyListing({ hidden }: Props) {
  const { clearAmenities } = usePageContext()

  if (hidden) return undefined

  return (
    <Empty className="col-span-full h-96">
      <EmptyHeader className="max-w-md">
        <EmptyMedia variant="icon">
          <SquareDashedIcon />
        </EmptyMedia>
        <EmptyTitle>No Listings Found</EmptyTitle>
        <EmptyDescription>
          We couldn't find any listings matching your selected filters. Try
          adjusting your filters or clearing them to see more results.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <div className="flex gap-2">
          <Button variant="outline" onClick={clearAmenities}>
            Browse All Listings
          </Button>
        </div>
      </EmptyContent>
    </Empty>
  )
}
