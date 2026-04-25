import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { ReactNode } from 'react'

interface KpiCardProps {
  description: string
  value: ReactNode
  badge: ReactNode
  footerPrimary: ReactNode
  footerSecondary: ReactNode
  className?: string
}

export function KpiCard({
  description,
  value,
  badge,
  footerPrimary,
  footerSecondary,
  className,
}: KpiCardProps) {
  return (
    <Card
      className={cn(
        'to-card from-primary/5 @container/card bg-linear-to-t shadow-xs',
        className,
      )}
    >
      <CardHeader className="flex-1 grid-cols-1! grid-rows-[auto_1fr] @[250px]/card:grid-cols-[1fr_auto]!">
        <CardDescription>{description}</CardDescription>
        <CardTitle className="font-mono text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
          {value}
        </CardTitle>
        <CardAction className="hidden @[250px]/card:block">{badge}</CardAction>
      </CardHeader>
      <CardFooter className="flex-col items-start gap-1.5 text-sm">
        <div className="line-clamp-1 flex gap-2 font-medium">
          <span className="@[250px]/card:hidden">{badge}</span>
          <span className="hidden @[250px]/card:block">{footerPrimary}</span>
        </div>
        <div className="text-muted-foreground">{footerSecondary}</div>
      </CardFooter>
    </Card>
  )
}
