import type { HostStats } from '@/data/host.functions'
import { format } from 'date-fns'
import { Calendar, Home, ShieldCheck, User } from 'lucide-react'

export function HostInfoRow({
  stats,
  userName,
}: {
  stats: HostStats
  userName: string
}) {
  return (
    <div className="order-2 px-4 lg:px-6">
      <div className="grid grid-cols-1 gap-2 @sm/main:grid-cols-2 @3xl/main:grid-cols-4">
        <div className="flex items-center gap-3 rounded-lg border p-3">
          <span className="rounded-lg bg-purple-600/80 p-2 text-white">
            <User className="size-6" />
          </span>
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="truncate font-mono text-sm font-semibold">
              {userName}
            </span>
            <span className="text-muted-foreground text-xs">
              {stats.hostSince
                ? `Host since ${format(new Date(stats.hostSince), 'MMM yyyy')}`
                : 'No data'}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-lg border p-3">
          <span className="rounded-lg bg-blue-600/80 p-2 text-white">
            <Calendar className="size-6" />
          </span>
          <div className="flex flex-1 flex-col">
            <span className="font-mono text-sm font-semibold">
              {format(new Date(stats.todayDate), 'MMMM d, yyyy')}
            </span>
            <span className="text-muted-foreground text-xs">
              {format(new Date(stats.todayDate), 'EEEE')}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-lg border p-3">
          <span className="rounded-lg bg-teal-700/70 p-2 text-white">
            <Home className="size-6" />
          </span>
          <div className="flex flex-1 flex-col">
            <span className="font-mono text-sm font-semibold">
              {stats.totalListings.toLocaleString()}
            </span>
            <span className="text-muted-foreground text-xs">
              Total Listings
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-lg border p-3">
          <span className="rounded-lg bg-green-600/80 p-2 text-white">
            <ShieldCheck className="size-6" />
          </span>
          <div className="flex flex-1 flex-col">
            <span className="font-mono text-sm font-semibold">
              {stats.verifiedListings.toLocaleString()}
            </span>
            <span className="text-muted-foreground text-xs">
              Verified Listings
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
