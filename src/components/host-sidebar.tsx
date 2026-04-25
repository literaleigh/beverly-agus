import * as React from 'react'
import {
  CircleQuestionMark,
  Home,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Star,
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
      url: '/host',
      icon: LayoutDashboard,
      exact: true,
    },
    {
      title: 'Listings',
      url: '/host/listings',
      icon: Home,
    },
    {
      title: 'Reviews',
      url: '/host/reviews',
      icon: Star,
    },
    {
      title: 'Messages',
      url: '/host/chats',
      icon: MessageSquare,
    },
  ],
  navSecondary: [
    {
      title: 'Get Help',
      url: '/host/get-help',
      icon: CircleQuestionMark,
    },
    {
      title: 'Exit',
      url: '/home',
      icon: LogOut,
    },
  ],
}

export function HostSidebar({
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
              <Link to="/host">
                <img src="/logo.svg" alt="Bevy" className="size-5!" />
                <span className="text-base font-semibold">Bevy Host</span>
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
