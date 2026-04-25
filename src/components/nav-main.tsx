import type { LucideIcon } from 'lucide-react'
import { Link } from '@tanstack/react-router'
import type { LinkProps } from '@tanstack/react-router'

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar'

export function NavMain({
  items,
}: {
  items: {
    title: string
    url: LinkProps['to']
    icon?: LucideIcon
    exact?: boolean
  }[]
}) {
  const { setOpenMobile } = useSidebar()
  return (
    <SidebarGroup>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton
                asChild
                tooltip={item.title}
                className="hover:bg-sidebar-accent/10 data-[active=true]:bg-sidebar-accent/20 active:bg-sidebar-accent/20 text-muted-foreground data-[active=true]:text-sidebar-foreground transition-colors"
              >
                <Link
                  to={item.url}
                  activeProps={{ 'data-active': true }}
                  activeOptions={{ exact: item.exact }}
                  onClick={() => setOpenMobile(false)}
                >
                  {item.icon && <item.icon />}
                  <span>{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
