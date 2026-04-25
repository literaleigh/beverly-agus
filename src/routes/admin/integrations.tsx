import { SiteHeader } from '@/components/site-header'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/admin/integrations')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <>
      <SiteHeader title="Integrations" />
      <div className="flex flex-1 flex-col p-6">
        <p className="text-muted-foreground">Integrations coming soon.</p>
      </div>
    </>
  )
}
