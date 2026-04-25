import { ChartAreaInteractive } from '@/components/chart-area-interactive'
import { SiteHeader } from '@/components/site-header'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  hostStatsQueryOptions,
  getHostTrafficQueryOptions,
} from '@/data/host.functions'
import { HostInfoRow } from './-components/host-info-row'
import { HostSectionCards } from './-components/host-section-cards'
import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute, Link } from '@tanstack/react-router'
import { Suspense } from 'react'
import { ArrowRight } from 'lucide-react'

export const Route = createFileRoute('/host/')({
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(hostStatsQueryOptions()),
  component: RouteComponent,
})

function RouteComponent() {
  const { session } = Route.useRouteContext()
  const { data: stats } = useSuspenseQuery(hostStatsQueryOptions())

  return (
    <>
      <SiteHeader />
      <div className="flex flex-1 flex-col">
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 pt-6 pb-4 md:gap-6 md:pt-6 md:pb-6">
            <HostSectionCards stats={stats} />
            <div className="order-1 flex items-center justify-between px-4 lg:px-6 @xl/main:order-2">
              <div>
                <h2 className="truncate text-2xl leading-loose font-semibold">
                  Welcome back, {session.user.name} 👋
                </h2>
                <p className="text-sm">
                  Your listings are live — here's how they're performing 🚀
                </p>
              </div>
              <Button
                className="hidden @xl/main:flex"
                variant="outline"
                asChild
              >
                <Link to="/host/listings">
                  My Listings
                  <ArrowRight />
                </Link>
              </Button>
            </div>
            <div className="order-4 px-4 lg:px-6">
              <Suspense fallback={<Skeleton className="rounded-xl" />}>
                <ChartAreaInteractive
                  queryOptionsFn={getHostTrafficQueryOptions}
                />
              </Suspense>
            </div>
            <HostInfoRow stats={stats} userName={session.user.name} />
          </div>
        </div>
      </div>
    </>
  )
}
