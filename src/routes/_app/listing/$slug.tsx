import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import {
  getOneListingQueryOptions,
  toggleFaveFromDetailMutationOptions,
} from "@/data/listings.functions";
import { recordRecentListingFn, recentListingKeys } from "@/data/recent-listings.functions";
import { ActionButtons } from "./-components/action-buttons";
import { PhotoGallery } from "@/components/photo-gallery";
import { ListingHeader } from "./-components/listing-header";
import { DescriptionSection } from "./-components/description-section";
import { AmenitiesCard } from "./-components/amenities-card";
import { HostCard } from "./-components/host-card";
import { RatingsBreakdown } from "./-components/ratings-breakdown";
import { ReportCard } from "./-components/report-card";
import { RatingCard } from "./-components/rating-card";

export const Route = createFileRoute("/_app/listing/$slug")({
  component: RouteComponent,
  loader: async ({ context: { queryClient }, params: { slug }, preload }) => {
    const listing = await queryClient.ensureQueryData(getOneListingQueryOptions({ slug }));
    if (!preload) {
      await recordRecentListingFn({ data: { listingId: listing.id } });
      await queryClient.invalidateQueries({ queryKey: recentListingKeys.all() });
    }
  },
});

function RouteComponent() {
  const router = useRouter();
  const { slug } = Route.useParams();
  const { data: listing } = useSuspenseQuery(getOneListingQueryOptions({ slug }));

  const toggleFaveMutation = useMutation(
    toggleFaveFromDetailMutationOptions({ listingId: listing.id, slug }),
  );
  const toggleFave = () => toggleFaveMutation.mutate();

  return (
    <div className="flex flex-col gap-y-(--page-gap) px-(--pad-x) py-4 pb-20 [--page-gap:--spacing(8)]">
      <ActionButtons
        isFaved={listing.isFaved}
        onBack={() => router.history.back()}
        onToggleFave={toggleFave}
      />
      <PhotoGallery listingId={listing.id} listingName={listing.name} images={listing.images} />
      <section className="grid grid-cols-3 gap-4" aria-label="Listing details">
        <article className="col-span-2 flex flex-col gap-y-(--page-gap)">
          <ListingHeader
            name={listing.name}
            verifiedStatus={listing.verifiedStatus}
            address={listing.address}
            rating={listing.rating}
            price={listing.price}
          />
          <DescriptionSection description={listing.description} />
          <RatingsBreakdown
            slug={listing.slug}
            rating={listing.rating}
            counts={{
              5: listing.rating5Count,
              4: listing.rating4Count,
              3: listing.rating3Count,
              2: listing.rating2Count,
              1: listing.rating1Count,
            }}
            featuredReview={listing.featuredReview}
          />
          <AmenitiesCard
            propertyType={listing.propertyType}
            createdAt={listing.createdAt}
            verifiedStatus={listing.verifiedStatus}
            amenities={listing.amenities}
          />
        </article>
        <aside className="space-y-(--page-gap)" aria-label="Host information">
          <HostCard host={listing.host} listingId={listing.id} />
          <ReportCard />
          {!listing.isOwner && (
            <RatingCard
              listingId={listing.id}
              slug={listing.slug}
              rating={listing.userRating}
              message={listing.userMessage}
            />
          )}
        </aside>
      </section>
      {/* <section className="space-y-2" aria-label="Listing map location"> */}
      {/*   <h3 className="text-xl font-semibold">Where you'll be</h3> */}
      {/*   <p className="truncate text-sm">{listing.address}</p> */}
      {/*   <div className="bg-muted aspect-video w-full overflow-hidden rounded-3xl" /> */}
      {/* </section> */}
    </div>
  );
}
