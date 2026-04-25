import { createFileRoute, Link, Outlet } from '@tanstack/react-router'
import {
  ChevronLeftIcon,
  LockIcon,
  MoonIcon,
  SunIcon,
  UserIcon,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { z } from 'zod'
import { Button } from '@/components/ui/button'

export const Route = createFileRoute('/_app/profile')({
  validateSearch: z.object({ from: z.string().optional() }),
  component: RouteComponent,
})

type NavItem = {
  label: string
  to: string
  icon?: LucideIcon
}

const navItems: NavItem[] = [
  { label: 'Profile', to: '/profile', icon: UserIcon },
  { label: 'Password', to: '/profile/password', icon: LockIcon },
]

function RouteComponent() {
  const { from } = Route.useSearch()

  return (
    <div className="mx-auto flex max-h-192 w-full max-w-4xl flex-1 border-x border-b">
      <aside className="w-full max-w-xl border-r px-4 py-4 lg:w-48">
        <nav className="flex flex-col space-y-1" aria-label="Settings">
          <Button variant="ghost" size="sm" className="justify-start" asChild>
            <Link to={from ?? '/home'}>
              <ChevronLeftIcon />
              Back
            </Link>
          </Button>
          {navItems.map(({ label, to, icon: Icon }) => (
            <Button
              key={label}
              variant="ghost"
              size="sm"
              className="justify-start"
              asChild
            >
              <Link
                to={to}
                search={{ from }}
                activeProps={{ className: 'bg-muted' }}
                activeOptions={{ exact: true }}
              >
                {Icon && <Icon />}
                {label}
              </Link>
            </Button>
          ))}
          <Button variant="ghost" size="sm" className="justify-start" asChild>
            <Link
              to="/profile/appearance"
              search={{ from }}
              activeProps={{ className: 'bg-muted' }}
              activeOptions={{ exact: true }}
            >
              <SunIcon className="scale-100 rotate-0 transition-all dark:hidden dark:scale-0 dark:-rotate-90" />
              <MoonIcon className="hidden scale-0 rotate-90 transition-all dark:block dark:scale-100 dark:rotate-0" />
              Appearance
            </Link>
          </Button>
        </nav>
      </aside>
      <Outlet />
    </div>
  )
}
