import { SiteHeader } from '@/components/site-header'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/admin/reports')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <>
      <SiteHeader title="Reports" />
      <div className="flex flex-1 flex-col p-6">
        <p className="text-muted-foreground">Reports coming soon.</p>
      </div>
    </>
  )
}
