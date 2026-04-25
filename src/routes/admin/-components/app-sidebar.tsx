import * as React from 'react'
import {
  ClipboardList,
  Flag,
  LayoutDashboard,
  LogOut,
  Plug,
  Settings,
  ShieldCheck,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { NavMain } from '@/components/nav-main'
import { NavSecondary } from '@/components/nav-secondary'
import { NavUser } from '@/components/nav-user'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'
import { Link } from '@tanstack/react-router'
import type { LinkProps } from '@tanstack/react-router'
import type { User } from 'better-auth'

type NavItem = {
  title: string
  url: LinkProps['to']
  icon: LucideIcon
  exact?: boolean
}

const data: { navMain: NavItem[]; navSecondary: NavItem[] } = {
  navMain: [
    {
      title: 'Dashboard',
      url: '/admin',
      icon: LayoutDashboard,
      exact: true,
    },
    {
      title: 'Applications',
      url: '/admin/applications',
      icon: ClipboardList,
    },
    {
      title: 'Verifications',
      url: '/admin/verifications',
      icon: ShieldCheck,
    },
    {
      title: 'Reports',
      url: '/admin/reports',
      icon: Flag,
    },
    {
      title: 'Integrations',
      url: '/admin/integrations',
      icon: Plug,
    },
  ],
  navSecondary: [
    {
      title: 'Settings',
      url: '/admin/settings',
      icon: Settings,
    },
    {
      title: 'Exit',
      url: '/home',
      icon: LogOut,
    },
  ],
}

export function AppSidebar({
  user,
  ...props
}: React.ComponentProps<typeof Sidebar> & { user: User }) {
  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="hover:bg-sidebar-accent/10 transition-colors data-[slot=sidebar-menu-button]:p-1.5!"
            >
              <Link to="/admin">
                <img src="/logo.svg" alt="Bevy" className="size-5!" />
                <span className="text-base font-semibold">Bevy Admin</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
        <NavSecondary items={data.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  )
}
