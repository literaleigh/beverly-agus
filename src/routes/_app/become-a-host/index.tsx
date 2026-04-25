import { createFileRoute, Link } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { Suspense } from 'react'
import {
  ArrowLeftIcon,
  BadgeCheckIcon,
  CrownIcon,
  IdCardIcon,
  MapPinIcon,
  PhoneIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { latestHostApplicationQueryOptions } from '@/data/host-application.functions'

export const Route = createFileRoute('/_app/become-a-host/')({
  component: RouteComponent,
  loader: async ({ context: { queryClient } }) => {
    await queryClient.ensureQueryData(latestHostApplicationQueryOptions())
  },
})

function RouteComponent() {
  return (
    <div className="mx-auto max-w-xl space-y-8 px-4 py-10">
      <div className="flex items-center gap-x-0.5">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/home">
            <ArrowLeftIcon className="size-5" />
          </Link>
        </Button>
        <h1 className="text-2xl font-semibold">Become a Host</h1>
      </div>

      <div className="space-y-2">
        <p className="text-muted-foreground text-sm">
          Share your space and earn by listing it on Bevy. To get started,
          you'll need to verify your identity and provide contact details.
        </p>
      </div>

      <div className="space-y-3">
        <h2 className="text-sm font-medium">Requirements</h2>
        <ul className="space-y-3">
          <li className="flex items-start gap-x-3">
            <PhoneIcon className="text-muted-foreground mt-0.5 size-4 shrink-0" />
            <div>
              <p className="text-sm font-medium">Phone number</p>
              <p className="text-muted-foreground text-xs">
                A valid contact number for tenants to reach you.
              </p>
            </div>
          </li>
          <li className="flex items-start gap-x-3">
            <MapPinIcon className="text-muted-foreground mt-0.5 size-4 shrink-0" />
            <div>
              <p className="text-sm font-medium">Address</p>
              <p className="text-muted-foreground text-xs">
                Your current residential address.
              </p>
            </div>
          </li>
          <li className="flex items-start gap-x-3">
            <IdCardIcon className="text-muted-foreground mt-0.5 size-4 shrink-0" />
            <div>
              <p className="text-sm font-medium">Government-issued ID</p>
              <p className="text-muted-foreground text-xs">
                A valid ID for identity verification by our team.
              </p>
            </div>
          </li>
        </ul>
      </div>

      <Suspense>
        <ApplicationCTA />
      </Suspense>
    </div>
  )
}

function ApplicationCTA() {
  const { data: application } = useSuspenseQuery(
    latestHostApplicationQueryOptions(),
  )

  if (application?.status === 'pending') {
    return (
      <div className="bg-muted space-y-1 rounded-lg p-4 text-center">
        <div className="flex items-center justify-center gap-x-2">
          <BadgeCheckIcon className="size-5" />
          <p className="text-sm font-medium">Application under review</p>
        </div>
        <p className="text-muted-foreground text-xs">
          Our team is reviewing your application. We'll notify you once a
          decision is made.
        </p>
      </div>
    )
  }

  if (application?.status === 'approved') {
    return (
      <Badge variant="outline" className="w-fit">
        <CrownIcon className="size-3" />
        Already a host
      </Badge>
    )
  }

  if (application?.status === 'rejected') {
    return (
      <div className="space-y-3">
        <div className="bg-destructive/10 text-destructive flex flex-col gap-1 rounded-lg p-4 text-sm">
          <p className="font-medium">Your application was rejected</p>
          {application.rejectionReason && (
            <p className="text-destructive/80">{application.rejectionReason}</p>
          )}
        </div>
        <Button asChild>
          <Link to="/become-a-host/apply">Re-apply</Link>
        </Button>
      </div>
    )
  }

  return (
    <Button asChild>
      <Link to="/become-a-host/apply">Start Application</Link>
    </Button>
  )
}
