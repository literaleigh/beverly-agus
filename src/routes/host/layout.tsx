import { HostSidebar } from '@/components/host-sidebar'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { getSession } from '@/data/auth.functions'
import {
  createFileRoute,
  Outlet,
  redirect,
  useRouteContext,
} from '@tanstack/react-router'

export const Route = createFileRoute('/host')({
  component: RouteComponent,
  beforeLoad: async ({ location }) => {
    const session = await getSession()

    if (!session) {
      throw redirect({
        to: '/login',
        search: { redirectTo: location.pathname },
      })
    }

    const roles = session.user.role?.split(',') ?? []
    if (!roles.includes('host') && !roles.includes('admin')) {
      throw redirect({ to: '/home' })
    }

    return { session }
  },
})

function RouteComponent() {
  const { session } = useRouteContext({ from: '/host' })

  return (
    <SidebarProvider>
      <HostSidebar user={session.user} />
      <SidebarInset className="overflow-hidden">
        <Outlet />
      </SidebarInset>
    </SidebarProvider>
  )
}
