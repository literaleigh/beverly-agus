import { KpiCard } from '@/components/kpi-card'
import { Badge } from '@/components/ui/badge'
import type { HostStats } from '@/data/host.functions'
import { Eye, Heart, Star, TrendingDown, TrendingUp } from 'lucide-react'

function gradientFrom(pct: number | null, higherIsBetter = true) {
  if (pct === null || pct === 0) return 'from-primary/5'
  const good = higherIsBetter ? pct > 0 : pct < 0
  return good ? 'from-primary/15' : 'from-red-500/10'
}

export function HostSectionCards({ stats }: { stats: HostStats }) {
  return (
    <div className="order-3 grid grid-cols-1 gap-4 px-4 lg:px-6 @xl/main:order-1 @xl/main:grid-cols-3">
      <KpiCard
        className={gradientFrom(stats.totalViews.pct)}
        description="Total Views"
        value={stats.totalViews.current.toLocaleString()}
        badge={
          <Badge variant="outline">
            {stats.totalViews.pct !== null ? (
              <>
                {stats.totalViews.pct >= 0 ? <TrendingUp /> : <TrendingDown />}
                {stats.totalViews.pct >= 0 ? '+' : ''}
                {stats.totalViews.pct}%
              </>
            ) : (
              <>
                <Eye />
                Views
              </>
            )}
          </Badge>
        }
        footerPrimary={
          stats.totalViews.pct !== null ? (
            <>
              {stats.totalViews.pct >= 0 ? 'Up' : 'Down'} vs prior 30 days{' '}
              {stats.totalViews.pct >= 0 ? (
                <TrendingUp className="size-4" />
              ) : (
                <TrendingDown className="size-4" />
              )}
            </>
          ) : (
            'Listing page views'
          )
        }
        footerSecondary={`Prior period: ${stats.totalViews.prev.toLocaleString()}`}
      />
      <KpiCard
        className={gradientFrom(stats.favorites.pct)}
        description="Favorites"
        value={stats.favorites.current.toLocaleString()}
        badge={
          <Badge variant="outline">
            {stats.favorites.pct !== null ? (
              <>
                {stats.favorites.pct >= 0 ? <TrendingUp /> : <TrendingDown />}
                {stats.favorites.pct >= 0 ? '+' : ''}
                {stats.favorites.pct}%
              </>
            ) : (
              <>
                <Heart />
                Saves
              </>
            )}
          </Badge>
        }
        footerPrimary={
          stats.favorites.pct !== null ? (
            <>
              {stats.favorites.pct >= 0 ? 'Up' : 'Down'} vs prior 30 days{' '}
              {stats.favorites.pct >= 0 ? (
                <TrendingUp className="size-4" />
              ) : (
                <TrendingDown className="size-4" />
              )}
            </>
          ) : (
            'Times saved by users'
          )
        }
        footerSecondary={`Prior period: ${stats.favorites.prev.toLocaleString()}`}
      />
      <KpiCard
        className={gradientFrom(stats.averageRating.pct)}
        description="Average Rating"
        value={
          stats.averageRating.current !== null
            ? stats.averageRating.current.toFixed(1)
            : 'No Data'
        }
        badge={
          <Badge variant="outline">
            {stats.averageRating.pct !== null ? (
              <>
                {stats.averageRating.pct >= 0 ? (
                  <TrendingUp />
                ) : (
                  <TrendingDown />
                )}
                {stats.averageRating.pct >= 0 ? '+' : ''}
                {stats.averageRating.pct}%
              </>
            ) : (
              <>
                <Star />
                Rating
              </>
            )}
          </Badge>
        }
        footerPrimary={
          stats.averageRating.pct !== null ? (
            <>
              {stats.averageRating.pct >= 0 ? 'Up' : 'Down'} vs prior 30 days{' '}
              {stats.averageRating.pct >= 0 ? (
                <TrendingUp className="size-4" />
              ) : (
                <TrendingDown className="size-4" />
              )}
            </>
          ) : (
            'Across all listings'
          )
        }
        footerSecondary={
          stats.averageRating.prev !== null
            ? `Prior period: ${stats.averageRating.prev.toFixed(1)}`
            : 'Prior period: No Data'
        }
      />
    </div>
  )
}
