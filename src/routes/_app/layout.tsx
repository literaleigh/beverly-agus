import { getSession } from '@/data/auth.functions'
import { AppHeader } from '@/components/app-header'
import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/_app')({
  component: RouteComponent,
  beforeLoad: async ({ location }) => {
    const session = await getSession()
    if (!session) {
      throw redirect({
        to: '/login',
        search: { redirectTo: location.pathname },
      })
    }
    return { session }
  },
})

function RouteComponent() {
  const { session } = Route.useRouteContext()

  return (
    <div className="flex min-h-svh flex-col">
      <AppHeader user={session.user} />
      <div className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col px-4">
        <Outlet />
      </div>
    </div>
  )
}
