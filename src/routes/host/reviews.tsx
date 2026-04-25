import { Link, createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { StarIcon } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getHostReviewsQueryOptions } from "@/data/host-reviews.functions";
import { cn, getInitials, prettyDate } from "@/lib/utils";

export const Route = createFileRoute("/host/reviews")({
  loader: ({ context: { queryClient } }) =>
    queryClient.ensureQueryData(getHostReviewsQueryOptions()),
  component: RouteComponent,
});

function RouteComponent() {
  const { data } = useSuspenseQuery(getHostReviewsQueryOptions());
  const { summary, reviews } = data;
  const totalReviews = summary.totalReviews;
  const roundedAverageRating = Math.round(summary.averageRating ?? 0);

  return (
    <>
      <SiteHeader title="Reviews" />
      <div className="@container/main flex flex-1 flex-col gap-2">
        <div className="flex flex-col gap-4 px-4 py-4 md:gap-6 md:py-6 lg:px-6">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-semibold">Reviews</h1>
            <p className="text-muted-foreground text-sm">
              See what guests are saying across all your listings.
            </p>
          </div>

          <section className="grid gap-4 md:grid-cols-3" aria-label="Review summary">
            <Card>
              <CardHeader className="flex-1 grid-cols-1! grid-rows-[auto_1fr] @md:grid-cols-[1fr_auto]!">
                <CardDescription>Total Reviews</CardDescription>
                <CardTitle className="font-mono text-2xl font-semibold tabular-nums @md:text-3xl">
                  {summary.totalReviews}
                </CardTitle>
                <CardAction>
                  <span className="text-muted-foreground text-sm font-medium">All-time</span>
                </CardAction>
              </CardHeader>
              <CardFooter className="flex-col items-start gap-1.5 text-sm">
                <div className="line-clamp-1 flex gap-2 font-medium">Guest reviews received</div>
              </CardFooter>
            </Card>
            <Card>
              <CardHeader>
                <CardDescription>Average Rating</CardDescription>
                <CardTitle className="flex items-center gap-2 font-mono text-2xl font-semibold tabular-nums @md:text-3xl">
                  {summary.averageRating?.toFixed(1) ?? "—"}
                  <span className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <StarIcon
                        key={i}
                        className={cn(
                          "size-5 fill-muted text-muted",
                          i < roundedAverageRating && "fill-yellow-400 text-yellow-400",
                        )}
                      />
                    ))}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardFooter className="flex-col items-start gap-1.5 text-sm">
                <div className="line-clamp-1 flex gap-2 font-medium">
                  Based on submitted guest ratings
                </div>
              </CardFooter>
            </Card>
            <Card>
              <CardContent className="gap-y-1">
                {([5, 4, 3, 2, 1] as const).map((stars) => {
                  const count = summary.breakdown[stars];
                  const pct = totalReviews > 0 ? (count / totalReviews) * 100 : 0;

                  return (
                    <div key={stars} className="flex items-center gap-2 text-sm">
                      <span className="w-2 text-right">{stars}</span>
                      <StarIcon className="size-2.5 shrink-0 fill-yellow-400 text-yellow-400" />
                      <div className="bg-muted h-2 flex-1 overflow-hidden rounded-full">
                        <div
                          className="h-full rounded-full bg-yellow-400 transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-muted-foreground w-8 text-right">{count}</span>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </section>

          <section className="space-y-4" aria-label="Review list">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-semibold">All Reviews</h2>
              <p className="text-muted-foreground text-sm">{totalReviews} total</p>
            </div>

            {reviews.length === 0 ? (
              <Card>
                <CardContent className="py-10 text-center text-sm text-muted-foreground">
                  No reviews yet.
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <Card key={`${review.userId}-${review.listingId}-${review.createdAt.toString()}`}>
                    <CardHeader className="gap-3 sm:grid-cols-[1fr_auto]">
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarImage
                            src={review.userImage ?? undefined}
                            alt={`${review.userName}'s profile picture`}
                          />
                          <AvatarFallback>{getInitials(review.userName)}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="font-semibold">{review.userName}</p>
                          <Link
                            to="/host/listings/$slug"
                            params={{ slug: review.listingSlug }}
                            className="text-muted-foreground truncate text-sm underline underline-offset-4"
                          >
                            {review.listingName}
                          </Link>
                        </div>
                      </div>
                      <p className="text-muted-foreground text-sm">
                        {prettyDate(review.createdAt)}
                      </p>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div
                        className="flex items-center gap-2"
                        aria-label={`${review.rating} out of 5 stars`}
                      >
                        <div className="flex">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <StarIcon
                              key={i}
                              className={cn(
                                "size-4",
                                i < review.rating
                                  ? "fill-yellow-400 text-yellow-400"
                                  : "text-muted-foreground",
                              )}
                              aria-hidden="true"
                            />
                          ))}
                        </div>
                        <span className="text-sm font-medium">{review.rating.toFixed(1)}</span>
                      </div>
                      {review.message ? (
                        <p className="text-sm leading-relaxed text-muted-foreground">
                          {review.message}
                        </p>
                      ) : (
                        <p className="text-sm italic text-muted-foreground">No written feedback.</p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
