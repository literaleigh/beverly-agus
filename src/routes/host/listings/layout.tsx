import { SiteHeader } from '@/components/site-header'
import { createFileRoute, Outlet } from '@tanstack/react-router'

export const Route = createFileRoute('/host/listings')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <>
      <SiteHeader />
      <div className="flex flex-1 overflow-hidden">
        <Outlet />
      </div>
    </>
  )
}
