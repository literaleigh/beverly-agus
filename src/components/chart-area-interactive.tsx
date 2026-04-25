import * as React from 'react'
import { format } from 'date-fns'
import { Bar, BarChart, CartesianGrid, XAxis } from 'recharts'
import { useSuspenseQuery } from '@tanstack/react-query'

import { useIsMobile } from '@/hooks/use-mobile'
import { getTrafficQueryOptions } from '@/data/analytics.functions'
import type { AnalyticsPeriod, TrafficData } from '@/data/analytics.functions'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart'
import type { ChartConfig } from '@/components/ui/chart'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

const chartConfig = {
  visitors: {
    label: 'Visitors',
    color: 'var(--color-blue-700)',
  },
  pageviews: {
    label: 'Page Views',
    color: 'var(--color-blue-700)',
  },
} satisfies ChartConfig

const PERIOD_OPTIONS: { value: AnalyticsPeriod; label: string }[] = [
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'Last 7 days' },
  { value: 'month', label: 'Last 30 days' },
]

interface ChartAreaInteractiveProps {
  queryOptionsFn?: (period: AnalyticsPeriod) => any
}

export function ChartAreaInteractive({
  queryOptionsFn,
}: ChartAreaInteractiveProps = {}) {
  const isMobile = useIsMobile()
  const [period, setPeriod] = React.useState<AnalyticsPeriod>('month')

  React.useEffect(() => {
    if (isMobile) setPeriod('week')
  }, [isMobile])

  const { data: traffic } = useSuspenseQuery<TrafficData>(
    (queryOptionsFn ?? getTrafficQueryOptions)(period),
  )

  const chartData = traffic.sessions.map((point, i) => ({
    date: point.x,
    visitors: point.y,
    pageviews: traffic.pageviews[i]?.y ?? 0,
  }))

  const description =
    period === 'today'
      ? 'Visitors & page views by hour'
      : 'Visitors & page views per day'

  return (
    <Card className="@container/card">
      <CardHeader>
        <CardTitle>Total Visitors</CardTitle>
        <CardDescription>
          <span className="hidden @[540px]/card:block">{description}</span>
          <span className="@[540px]/card:hidden">
            {period === 'today' ? 'Today' : 'Per day'}
          </span>
        </CardDescription>
        <CardAction>
          <ToggleGroup
            type="single"
            value={period}
            onValueChange={(v) => v && setPeriod(v as AnalyticsPeriod)}
            variant="outline"
            className="hidden *:data-[slot=toggle-group-item]:px-4! @[767px]/card:flex"
          >
            {PERIOD_OPTIONS.map((o) => (
              <ToggleGroupItem key={o.value} value={o.value}>
                {o.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <Select
            value={period}
            onValueChange={(v) => setPeriod(v as AnalyticsPeriod)}
          >
            <SelectTrigger
              className="flex w-40 **:data-[slot=select-value]:block **:data-[slot=select-value]:truncate @[767px]/card:hidden"
              size="sm"
              aria-label="Select a value"
            >
              <SelectValue placeholder="Last 30 days" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              {PERIOD_OPTIONS.map((o) => (
                <SelectItem
                  key={o.value}
                  value={o.value}
                  className="rounded-lg"
                >
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardAction>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        <ChartContainer config={chartConfig} className="h-62.5 w-full">
          {chartData.length === 0 ? (
            <div className="flex h-full items-center justify-center">
              <p className="text-muted-foreground text-sm">No data available</p>
            </div>
          ) : (
            <BarChart data={chartData} barGap={-30}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={32}
                tickFormatter={(value) =>
                  format(new Date(value), period === 'today' ? 'ha' : 'MMM d')
                }
              />
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    labelFormatter={(value) =>
                      format(
                        new Date(value),
                        period === 'today' ? 'h:mm a' : 'MMM d',
                      )
                    }
                    indicator="dot"
                  />
                }
              />
              <Bar
                dataKey="pageviews"
                fill="var(--color-pageviews)"
                radius={[4, 4, 0, 0]}
                barSize={30}
                fillOpacity={0.5}
              />
              <Bar
                dataKey="visitors"
                fill="var(--color-visitors)"
                radius={[4, 4, 0, 0]}
                barSize={30}
              />
            </BarChart>
          )}
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
