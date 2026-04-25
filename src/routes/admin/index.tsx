import { ChartAreaInteractive } from '@/components/chart-area-interactive'
import { DailyStatsCard } from './-components/daily-stats-card'
import { SectionCards } from './-components/section-cards'
import { SiteHeader } from '@/components/site-header'
import { getKPIQueryOptions } from '@/data/analytics.functions'
import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { Skeleton } from '@/components/ui/skeleton'
import { Suspense } from 'react'

export const Route = createFileRoute('/admin/')({
  loader: ({ context }) => {
    return context.queryClient.ensureQueryData(getKPIQueryOptions())
  },
  component: RouteComponent,
})

function RouteComponent() {
  const { data: kpi } = useSuspenseQuery(getKPIQueryOptions())

  return (
    <>
      <SiteHeader />
      <div className="flex flex-1 flex-col">
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <SectionCards kpi={kpi} />
            <div className="grid grid-cols-1 gap-4 px-4 lg:px-6 @5xl/main:grid-cols-[1fr_2fr]">
              <Suspense fallback={<Skeleton className="rounded-xl" />}>
                <DailyStatsCard />
              </Suspense>
              <Suspense fallback={<Skeleton className="rounded-xl" />}>
                <ChartAreaInteractive />
              </Suspense>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
