import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { ChevronLeftIcon, StarIcon } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { cn, getInitials, prettyDate } from '@/lib/utils'
import { getListingReviewsQueryOptions } from '@/data/listing-reviews.functions'

export const Route = createFileRoute('/_app/listing/$slug_/reviews')({
  component: RouteComponent,
  loader: async ({ context: { queryClient }, params: { slug } }) => {
    await queryClient.ensureQueryData(getListingReviewsQueryOptions({ slug }))
  },
})

function RouteComponent() {
  const router = useRouter()
  const { slug } = Route.useParams()
  const { data: reviews } = useSuspenseQuery(
    getListingReviewsQueryOptions({ slug }),
  )

  return (
    <div className="flex flex-col gap-y-6 px-(--pad-x) py-4 pb-20">
      <div className="flex items-center gap-x-3">
        <Button
          variant="outline"
          onClick={() => router.history.back()}
          aria-label="Go back to previous page"
        >
          <ChevronLeftIcon aria-hidden="true" />
          Back
        </Button>
        <h2 className="text-2xl font-semibold">Reviews</h2>
      </div>

      {reviews.length === 0 ? (
        <p className="text-muted-foreground py-16 text-center">
          No reviews yet.
        </p>
      ) : (
        <div className="flex flex-col">
          {reviews.map((review, index) => (
            <div key={review.userId}>
              <div className="flex flex-col gap-y-3 py-5">
                <div className="flex items-center gap-x-3">
                  <Avatar size="sm">
                    <AvatarImage
                      src={review.userImage ?? undefined}
                      alt={`${review.userName}'s profile picture`}
                    />
                    <AvatarFallback aria-label={review.userName}>
                      {getInitials(review.userName)}
                    </AvatarFallback>
                  </Avatar>
                  <p className="text-sm font-semibold">{review.userName}</p>
                  <div
                    className="flex"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    {Array.from({ length: 5 }).map((_, i) => (
                      <StarIcon
                        key={i}
                        className={cn(
                          'size-3.5',
                          i < review.rating
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-muted-foreground',
                        )}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <p className="text-muted-foreground ml-auto text-xs">
                    {prettyDate(review.createdAt)}
                  </p>
                </div>
                {review.message && (
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {review.message}
                  </p>
                )}
              </div>
              {index < reviews.length - 1 && <Separator />}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
