import { createFileRoute, Outlet, useMatchRoute } from '@tanstack/react-router'
import { useStore } from '@tanstack/react-store'
import { toast } from 'sonner'
import { mutationOptions, useMutation } from '@tanstack/react-query'
import { createListing } from '@/data/listings.functions'
import {
  addListingStore,
  resetAddListingDraft,
} from '@/store/add-listing-store'
import { Button } from '@/components/ui/button'
import type { Amenities } from '@/db/schema/app'

export const Route = createFileRoute('/host/listings/add')({
  component: RouteComponent,
})

const steps = [
  '/host/listings/add',
  '/host/listings/add/basic-info',
  '/host/listings/add/images',
] as const

const createListingMutation = mutationOptions({
  mutationFn: (data: Parameters<typeof createListing>[0]['data']) =>
    createListing({ data }),
})

function RouteComponent() {
  const matchRoute = useMatchRoute()
  const navigate = Route.useNavigate()
  const formState = useStore(addListingStore, (s) => s)

  const currentIndex = steps.findIndex((step) =>
    matchRoute({ to: step, fuzzy: false }),
  )

  const mutation = useMutation(createListingMutation)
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
        return formState.uploadedImages.length >= 1
      default:
        return false
    }
  })()

  const handleBack = () => {
    if (currentIndex > 0) {
      navigate({ to: steps[currentIndex - 1] })
    } else {
      navigate({ to: '..' })
    }
  }

  const handleNext = async () => {
    if (formState.validateCurrentStep) {
      const isValid = await formState.validateCurrentStep()
      if (!isValid) return
    }

    if (isLastStep) {
      mutation.mutate(
        {
          name: formState.name,
          description: formState.description,
          address: formState.address,
          propertyType: formState.propertyType!,
          price: formState.price!,
          amenities: Object.fromEntries(
            formState.amenities.map((k) => [k, true]),
          ) as Amenities,
          images: formState.uploadedImages.map((i) => i.url),
        },
        {
          onSuccess: () => {
            resetAddListingDraft()
            toast.success('Listing created!')
            navigate({ to: '/host/listings' })
          },
          onError: (error) => {
            toast.error(error.message || 'Failed to create listing')
          },
        },
      )
      return
    }

    navigate({ to: steps[currentIndex + 1] })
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
            <Button
              className="min-w-20"
              onClick={handleNext}
              disabled={!canProceed || mutation.isPending}
            >
              {mutation.isPending
                ? 'Creating...'
                : isLastStep
                  ? 'Create Listing'
                  : 'Next'}
            </Button>
          </div>
        </div>
      </footer>
    </div>
  )
}
