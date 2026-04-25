import { Link } from '@tanstack/react-router'
import { StarIcon } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { cn, getInitials, prettyDate } from '@/lib/utils'

export function RatingsBreakdown({
  slug,
  rating,
  counts,
  featuredReview,
}: {
  slug: string
  rating: number
  counts: Record<1 | 2 | 3 | 4 | 5, number>
  featuredReview:
    | {
        id: string
        rating: number
        message: string | null
        createdAt: Date
        userName: string
        userImage: string | null
      }
    | null
    | undefined
}) {
  const total = Object.values(counts).reduce((sum, n) => sum + n, 0)

  return (
    <div className="flex flex-col gap-4 px-4">
      <div className="flex items-center gap-4">
        <div className="flex flex-col items-center">
          <p className="text-5xl font-bold">{rating.toFixed(1)}</p>
          <div className="mt-1 flex">
            {Array.from({ length: 5 }).map((_, i) => (
              <StarIcon
                key={i}
                className={cn(
                  'size-4',
                  i < Math.round(rating)
                    ? 'fill-yellow-400 text-yellow-400'
                    : 'text-muted-foreground',
                )}
                aria-hidden="true"
              />
            ))}
          </div>
          <p className="text-muted-foreground mt-1 text-sm">
            {total} review{total !== 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex flex-1 flex-col gap-1">
          {([5, 4, 3, 2, 1] as const).map((stars) => {
            const pct = total > 0 ? (counts[stars] / total) * 100 : 0
            return (
              <div key={stars} className="flex items-center gap-2 text-sm">
                <span className="w-2 shrink-0 text-right">{stars}</span>
                <StarIcon
                  className="size-3.5 shrink-0 fill-yellow-400 text-yellow-400"
                  aria-hidden="true"
                />
                <div className="bg-muted h-2 flex-1 overflow-hidden rounded-full">
                  <div
                    className="h-full rounded-full bg-yellow-400 transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="text-muted-foreground ml-2 shrink-0">
                  {counts[stars]}
                </span>
              </div>
            )
          })}
        </div>
      </div>
      {featuredReview && (
        <>
          <Separator />
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <Avatar size="sm">
                <AvatarImage src={featuredReview.userImage ?? undefined} />
                <AvatarFallback>
                  {getInitials(featuredReview.userName)}
                </AvatarFallback>
              </Avatar>
              <p className="text-sm font-semibold">{featuredReview.userName}</p>
              <div className="flex">
                {Array.from({ length: 5 }).map((_, i) => (
                  <StarIcon
                    key={i}
                    className={cn(
                      'size-3',
                      i < featuredReview.rating
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-muted-foreground',
                    )}
                    aria-hidden="true"
                  />
                ))}
              </div>
              <p className="text-xs font-bold">
                {featuredReview.rating.toFixed(1)}
              </p>
              <p className="text-muted-foreground text-xs">
                {prettyDate(featuredReview.createdAt)}
              </p>
            </div>
            {featuredReview.message && (
              <p className="text-sm leading-relaxed">
                {featuredReview.message}
              </p>
            )}
            <Separator />
            <Link
              to="/listing/$slug/reviews"
              params={{ slug }}
              className="text-sm font-medium underline underline-offset-4"
            >
              See all reviews
            </Link>
          </div>
        </>
      )}
    </div>
  )
}
