import { TrendingUp, TrendingDown, Users, Clock } from 'lucide-react'

import type { KpiData } from '@/data/analytics.functions'
import { Badge } from '@/components/ui/badge'
import { KpiCard } from '@/components/kpi-card'

function formatSeconds(s: number): string {
  const m = Math.floor(s / 60)
  const rem = s % 60
  return m > 0 ? `${m}m ${rem}s` : `${rem}s`
}

function gradientFrom(pct: number | null, higherIsBetter = true) {
  if (pct === null || pct === 0) return 'from-primary/5'
  const good = higherIsBetter ? pct > 0 : pct < 0
  return good ? 'from-primary/15' : 'from-red-500/10'
}

export function SectionCards({ kpi }: { kpi: KpiData }) {
  return (
    <div className="grid grid-cols-1 gap-4 px-4 lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
      <KpiCard
        className={gradientFrom(kpi.revenue.pct)}
        description="Total Revenue"
        value="—"
        badge={
          <Badge variant="outline">
            <Clock />
            Soon
          </Badge>
        }
        footerPrimary="Revenue tracking coming soon"
        footerSecondary="Not yet configured"
      />
      <KpiCard
        className={gradientFrom(kpi.mau.pct)}
        description="Monthly Active Users"
        value={kpi.mau.current.toLocaleString()}
        badge={
          <Badge variant="outline">
            {kpi.mau.pct !== null ? (
              <>
                {kpi.mau.pct >= 0 ? <TrendingUp /> : <TrendingDown />}
                {kpi.mau.pct >= 0 ? '+' : ''}
                {kpi.mau.pct}%
              </>
            ) : (
              <>
                <Users />
                MAU
              </>
            )}
          </Badge>
        }
        footerPrimary={
          kpi.mau.pct !== null ? (
            <>
              {kpi.mau.pct >= 0 ? 'Up' : 'Down'} vs prior month{' '}
              {kpi.mau.pct >= 0 ? (
                <TrendingUp className="size-4" />
              ) : (
                <TrendingDown className="size-4" />
              )}
            </>
          ) : (
            <>
              Unique active users <Users className="size-4" />
            </>
          )
        }
        footerSecondary={`Prior period: ${kpi.mau.prev.toLocaleString()}`}
      />
      <KpiCard
        className={gradientFrom(kpi.avgSession.pct)}
        description="Avg. Session"
        value={formatSeconds(kpi.avgSession.current)}
        badge={
          <Badge variant="outline">
            {kpi.avgSession.pct !== null ? (
              <>
                {kpi.avgSession.pct >= 0 ? <TrendingUp /> : <TrendingDown />}
                {kpi.avgSession.pct >= 0 ? '+' : ''}
                {kpi.avgSession.pct}%
              </>
            ) : (
              <>
                <Clock />
                Session
              </>
            )}
          </Badge>
        }
        footerPrimary={
          kpi.avgSession.pct !== null ? (
            <>
              {kpi.avgSession.pct >= 0 ? 'Up' : 'Down'} vs prior month{' '}
              {kpi.avgSession.pct >= 0 ? (
                <TrendingUp className="size-4" />
              ) : (
                <TrendingDown className="size-4" />
              )}
            </>
          ) : (
            <>
              Average session duration <Clock className="size-4" />
            </>
          )
        }
        footerSecondary={`Prior period: ${formatSeconds(kpi.avgSession.prev)}`}
      />
      <KpiCard
        className={gradientFrom(kpi.bounceRate.pct, false)}
        description="Bounce Rate"
        value={`${kpi.bounceRate.current}%`}
        badge={
          <Badge variant="outline">
            {kpi.bounceRate.pct !== null ? (
              <>
                {kpi.bounceRate.pct >= 0 ? <TrendingUp /> : <TrendingDown />}
                {kpi.bounceRate.pct >= 0 ? '+' : ''}
                {kpi.bounceRate.pct}%
              </>
            ) : (
              <>
                <TrendingDown />
                Bounce
              </>
            )}
          </Badge>
        }
        footerPrimary={
          kpi.bounceRate.pct !== null ? (
            <>
              {kpi.bounceRate.pct >= 0 ? 'Up' : 'Down'} vs prior month{' '}
              {kpi.bounceRate.pct >= 0 ? (
                <TrendingUp className="size-4" />
              ) : (
                <TrendingDown className="size-4" />
              )}
            </>
          ) : (
            <>
              Single-page sessions <TrendingDown className="size-4" />
            </>
          )
        }
        footerSecondary={`Prior period: ${kpi.bounceRate.prev}%`}
      />
    </div>
  )
}
