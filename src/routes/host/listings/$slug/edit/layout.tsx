import { createFileRoute, Outlet, useMatchRoute } from '@tanstack/react-router'
import { useStore } from '@tanstack/react-store'
import { toast } from 'sonner'
import {
  mutationOptions,
  useMutation,
  useSuspenseQuery,
} from '@tanstack/react-query'
import {
  getOneListingQueryOptions,
  listingKeys,
  updateListing,
} from '@/data/listings.functions'
import {
  editListingStore,
  initEditListingDraft,
} from '@/store/edit-listing-store'
import { Button } from '@/components/ui/button'
import type { Amenities } from '@/db/schema/app'

export const Route = createFileRoute('/host/listings/$slug/edit')({
  loader: async ({ context: { queryClient }, params: { slug } }) => {
    const listing = await queryClient.ensureQueryData(
      getOneListingQueryOptions({ slug }),
    )
    initEditListingDraft(listing)
  },
  component: RouteComponent,
})

const steps = [
  '/host/listings/$slug/edit',
  '/host/listings/$slug/edit/basic-info',
  '/host/listings/$slug/edit/images',
] as const

const updateListingMutation = mutationOptions({
  mutationFn: (data: Parameters<typeof updateListing>[0]['data']) =>
    updateListing({ data }),
})

function RouteComponent() {
  const { slug } = Route.useParams()
  const { data: listing } = useSuspenseQuery(
    getOneListingQueryOptions({ slug }),
  )
  const matchRoute = useMatchRoute()
  const navigate = Route.useNavigate()
  const formState = useStore(editListingStore, (s) => s)

  const currentIndex = steps.findIndex((step) =>
    matchRoute({ to: step, fuzzy: false }),
  )

  const mutation = useMutation(updateListingMutation)
  const isLastStep = currentIndex === steps.length - 1

  const canProceed = (() => {
    switch (currentIndex) {
      case 0:
        return formState.propertyType !== null
      case 1:
        return (
          formState.name.trim() !== '' &&
          formState.address.trim() !== '' &&
          formState.price !== null &&
          formState.price >= 1
        )
      case 2:
        return formState.keepImages.length + formState.newImages.length >= 1
      default:
        return false
    }
  })()

  const handleSave = async () => {
    if (formState.validateCurrentStep) {
      const isValid = await formState.validateCurrentStep()
      if (!isValid) return
    }
    mutation.mutate(
      {
        id: listing.id,
        data: {
          name: formState.name,
          description: formState.description,
          address: formState.address,
          propertyType: formState.propertyType!,
          price: formState.price!,
          amenities: Object.fromEntries(
            formState.amenities.map((k) => [k, true]),
          ) as Amenities,
          images: [
            ...formState.keepImages,
            ...formState.newImages.map((i) => i.url),
          ],
        },
      },
      {
        onSuccess: (_, _vars, _res, { client }) => {
          client.invalidateQueries({ queryKey: listingKeys.one({ slug }) })
          toast.success('Listing updated!')
          navigate({ to: '/host/listings/$slug', params: { slug } })
        },
        onError: (error) => {
          toast.error(error.message || 'Failed to update listing')
        },
      },
    )
  }

  const handleBack = () => {
    if (currentIndex > 0) {
      navigate({ to: steps[currentIndex - 1], params: { slug } })
    } else {
      navigate({ to: '..' })
    }
  }

  const handleNext = async () => {
    if (isLastStep) {
      await handleSave()
      return
    }

    if (formState.validateCurrentStep) {
      const isValid = await formState.validateCurrentStep()
      if (!isValid) return
    }

    navigate({ to: steps[currentIndex + 1], params: { slug } })
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="relative min-h-0 flex-1">
        <div className="absolute inset-0 overflow-y-auto [scrollbar-gutter:stable]">
          <Outlet />
        </div>
      </div>
      <footer className="bg-background shrink-0 border-t px-4 py-4">
        <div className="mx-auto flex w-full flex-col gap-4">
          <div className="flex gap-2">
            {steps.map((step, i) => (
              <div
                key={step}
                className="bg-muted h-1 w-full overflow-hidden rounded-full"
              >
                <div
                  className="bg-primary h-full rounded-full transition-all duration-500"
                  style={{ width: i < currentIndex ? '100%' : '0%' }}
                />
              </div>
            ))}
          </div>
          <div className="flex justify-between">
            <Button
              className="min-w-20"
              variant="ghost"
              onClick={handleBack}
              disabled={mutation.isPending}
            >
              Back
            </Button>
            <div className="flex gap-2">
              {!isLastStep && (
                <Button
                  className="min-w-20"
                  variant="outline"
                  onClick={handleSave}
                  disabled={mutation.isPending}
                >
                  {mutation.isPending ? 'Saving...' : 'Save changes'}
                </Button>
              )}
              <Button
                className="min-w-20"
                onClick={handleNext}
                disabled={!canProceed || mutation.isPending}
              >
                {isLastStep ? 'Save changes' : 'Next'}
              </Button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
