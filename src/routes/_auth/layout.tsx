import { getSession } from '@/data/auth.functions'
import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import z from 'zod'
import { Route as VerifyEmailRoute } from './verify-email'

export const Route = createFileRoute('/_auth')({
  component: RouteComponent,
  validateSearch: z.object({
    redirectTo: z.string().optional(),
  }),
  beforeLoad: async ({ location }) => {
    if (location.pathname === VerifyEmailRoute.path) return

    const session = await getSession()

    if (session) {
      throw redirect({ to: '/home', replace: true })
    }
  },
})

function RouteComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center py-8">
      <Outlet />
    </div>
  )
}
