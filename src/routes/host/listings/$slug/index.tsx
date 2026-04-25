import { createFileRoute, Link } from '@tanstack/react-router'
import {
  mutationOptions,
  useMutation,
  useSuspenseQuery,
} from '@tanstack/react-query'
import {
  ChevronLeftIcon,
  PencilIcon,
  ShieldCheckIcon,
  TrashIcon,
} from 'lucide-react'
import { toast } from 'sonner'
import {
  deleteListing,
  getOneListingQueryOptions,
  listingKeys,
} from '@/data/listings.functions'
import { PhotoGallery } from '@/components/photo-gallery'
import { ListingHeader } from '@/routes/_app/listing/-components/listing-header'
import { DescriptionSection } from '@/routes/_app/listing/-components/description-section'
import { AmenitiesCard } from '@/routes/_app/listing/-components/amenities-card'
import { Button } from '@/components/ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'

export const Route = createFileRoute('/host/listings/$slug/')({
  loader: ({ context: { queryClient }, params: { slug } }) =>
    queryClient.ensureQueryData(getOneListingQueryOptions({ slug })),
  component: RouteComponent,
})

const deleteListingMutation = mutationOptions({
  mutationFn: (id: string) => deleteListing({ data: { id } }),
})

function RouteComponent() {
  const { slug } = Route.useParams()
  const navigate = Route.useNavigate()
  const { data: listing } = useSuspenseQuery(
    getOneListingQueryOptions({ slug }),
  )
  const mutation = useMutation(deleteListingMutation)

  const handleDelete = () => {
    mutation.mutate(listing.id, {
      onSuccess: async (_data, _vars, _res, { client }) => {
        await client.invalidateQueries({ queryKey: listingKeys.all })
        toast.success('Listing deleted')
        navigate({ to: '../../listings' })
      },
      onError: (error) => {
        toast.error(error.message || 'Failed to delete listing')
      },
    })
  }

  return (
    <div className="flex flex-col gap-y-(--page-gap) px-4 py-4 pb-20 [--page-gap:--spacing(8)] md:py-6 lg:px-6">
      <div className="flex gap-x-2.5">
        <Button asChild variant="outline">
          <Route.Link to="../../listings">
            <ChevronLeftIcon />
            Back
          </Route.Link>
        </Button>
        <div className="ml-auto flex items-center gap-x-2.5">
            <Button asChild variant="outline">
              <Link to="/host/listings/$slug/verify" params={{ slug }}>
                <ShieldCheckIcon />
                Verify Listing
              </Link>
            </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                className="text-destructive hover:text-destructive"
              >
                <TrashIcon />
                Delete
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete listing?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete "{listing.name}". This action
                  cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDelete}
                  disabled={mutation.isPending}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  {mutation.isPending ? 'Deleting...' : 'Delete'}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <Button asChild>
            <Link to="/host/listings/$slug/edit" params={{ slug }}>
              <PencilIcon />
              Edit
            </Link>
          </Button>
        </div>
      </div>
      <PhotoGallery
        listingId={listing.id}
        listingName={listing.name}
        images={listing.images}
      />
      <div className="flex flex-col gap-y-(--page-gap)">
        <ListingHeader
          name={listing.name}
          verifiedStatus={listing.verifiedStatus}
          address={listing.address}
          rating={listing.rating}
          price={listing.price}
        />
        <DescriptionSection description={listing.description} />
        <AmenitiesCard
          propertyType={listing.propertyType}
          createdAt={listing.createdAt}
          verifiedStatus={listing.verifiedStatus}
          amenities={listing.amenities}
        />
      </div>
      <section className="space-y-2" aria-label="Listing map location">
        <h3 className="text-xl font-semibold">Where you'll be</h3>
        <p className="truncate text-sm">{listing.address}</p>
        <div className="bg-muted aspect-video w-full overflow-hidden rounded-3xl" />
      </section>
    </div>
  )
}
