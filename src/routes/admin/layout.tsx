import { AppSidebar } from './-components/app-sidebar'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { getSession } from '@/data/auth.functions'
import {
  createFileRoute,
  Outlet,
  redirect,
  useRouteContext,
} from '@tanstack/react-router'

export const Route = createFileRoute('/admin')({
  component: RouteComponent,
  beforeLoad: async ({ location }) => {
    const session = await getSession()

    if (!session) {
      throw redirect({
        to: '/login',
        search: { redirectTo: location.pathname },
      })
    }

    if (!session.user.role?.split(',').includes('admin')) {
      throw redirect({ to: '/home' })
    }

    return { session }
  },
})

function RouteComponent() {
  const { session } = useRouteContext({ from: '/admin' })

  return (
    <SidebarProvider>
      <AppSidebar user={session.user} />
      <SidebarInset className="overflow-x-hidden">
        <Outlet />
      </SidebarInset>
    </SidebarProvider>
  )
}
