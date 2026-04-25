import {
  addDays,
  format,
  isAfter,
  isSameDay,
  isToday,
  startOfWeek,
  subDays,
} from 'date-fns'
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  TrendingDown,
  TrendingUp,
  UserPlus,
  Users,
} from 'lucide-react'
import { useState } from 'react'
import {
  MiniCalendar,
  MiniCalendarDays,
  useMiniCalendar,
} from '@/components/kibo-ui/mini-calendar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { getDailyStatsQueryOptions } from '@/data/analytics.functions'
import { useSuspenseQuery } from '@tanstack/react-query'

function PctBadge({ value }: { value: number | null }) {
  if (value === null) return null
  const Icon = value > 0 ? TrendingUp : value < 0 ? TrendingDown : TrendingUp
  const color =
    value > 0
      ? 'text-green-600'
      : value < 0
        ? 'text-red-600'
        : 'text-muted-foreground'
  return (
    <Badge variant="outline" className={cn('ml-auto', color)}>
      <Icon />
      {value > 0 ? '+' : ''}
      {value}%
    </Badge>
  )
}

function CompactDay({ date }: { date: Date }) {
  const { selectedDate, onDateSelect } = useMiniCalendar()
  const isSelected = selectedDate && isSameDay(date, selectedDate)
  const isFuture = isAfter(date, new Date())
  return (
    <Button
      variant={isSelected ? 'default' : 'ghost'}
      className={cn('size-8', isToday(date) && !isSelected && 'bg-accent')}
      onClick={() => onDateSelect(date)}
      disabled={isFuture}
      type="button"
    >
      <span className="text-sm font-semibold">{format(date, 'd')}</span>
    </Button>
  )
}

export function DailyStatsCard() {
  const [startDate, setStartDate] = useState(() => startOfWeek(new Date()))
  const [selectedDate, setSelectedDate] = useState(() => new Date())

  const lastDay = addDays(startDate, 6)
  const nextDisabled = isToday(lastDay) || isAfter(lastDay, new Date())

  const dateStr = format(selectedDate, 'yyyy-MM-dd')
  const { data: stats } = useSuspenseQuery(getDailyStatsQueryOptions(dateStr))

  return (
    <Card>
      <CardHeader>
        <CardTitle>{format(startDate, 'MMMM yyyy')}</CardTitle>
        <CardAction className="hidden @5xl/main:flex">
          <div className="flex items-center gap-1">
            <Button
              size="icon-xs"
              variant="default"
              onClick={() => setStartDate(startOfWeek(subDays(startDate, 7)))}
              aria-label="Previous week"
            >
              <ChevronLeft />
            </Button>
            <Button
              size="icon-xs"
              variant={nextDisabled ? 'ghost' : 'default'}
              onClick={() => setStartDate(startOfWeek(addDays(startDate, 7)))}
              disabled={nextDisabled}
              aria-label="Next week"
            >
              <ChevronRight />
            </Button>
          </div>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-row gap-4 @5xl/main:flex-col">
        <div className="hidden w-fit flex-col @5xl/main:flex @5xl/main:w-full">
          <div className="flex w-full justify-between">
            {Array.from({ length: 7 }, (_, i) => (
              <span
                key={i}
                className="text-muted-foreground flex size-8 items-center justify-center text-[10px] font-medium"
              >
                {format(addDays(startDate, i), 'EEE')}
              </span>
            ))}
          </div>
          <MiniCalendar
            value={selectedDate}
            onValueChange={(d) => d && setSelectedDate(d)}
            startDate={startDate}
            onStartDateChange={(d) => d && setStartDate(d)}
            days={7}
            className="w-full border-none bg-transparent p-0"
          >
            <MiniCalendarDays className="w-full justify-between">
              {(date) => <CompactDay date={date} />}
            </MiniCalendarDays>
          </MiniCalendar>
        </div>
        {stats.views === 0 && stats.visitors === 0 && stats.newUsers === 0 ? (
          <div className="text-muted-foreground flex flex-1 items-center justify-center py-4 text-sm">
            No records for this day
          </div>
        ) : (
          <div className="flex flex-1 flex-col gap-2 @xl/main:flex-row @5xl/main:flex-col">
            <div className="flex flex-1 items-center gap-3 rounded-lg border p-3">
              <span className="rounded-lg bg-teal-700/70 p-2 text-white">
                <Eye className="size-6" />
              </span>
              <div className="flex flex-1 flex-col">
                <span className="flex w-full items-center gap-1.5 font-mono text-sm font-semibold">
                  {stats.views.toLocaleString()}
                  <PctBadge value={stats.viewsPct} />
                </span>
                <span className="text-muted-foreground text-xs">Views</span>
              </div>
            </div>
            <div className="flex flex-1 items-center gap-3 rounded-lg border p-3">
              <span className="rounded-lg bg-indigo-600/80 p-2 text-white">
                <Users className="size-6" />
              </span>
              <div className="flex flex-1 flex-col">
                <span className="flex w-full items-center gap-1.5 font-mono text-sm font-semibold">
                  {stats.visitors.toLocaleString()}
                  <PctBadge value={stats.visitorsPct} />
                </span>
                <span className="text-muted-foreground text-xs">Visitors</span>
              </div>
            </div>
            <div className="flex flex-1 items-center gap-3 rounded-lg border p-3">
              <span className="rounded-lg bg-orange-600/85 p-2 text-white">
                <UserPlus className="size-6" />
              </span>
              <div className="flex flex-1 flex-col">
                <span className="flex w-full items-center gap-1.5 font-mono text-sm font-semibold">
                  {stats.newUsers.toLocaleString()}
                  <PctBadge value={stats.newUsersPct} />
                </span>
                <span className="text-muted-foreground text-xs">New Users</span>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
