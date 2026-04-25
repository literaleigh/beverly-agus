import { ScrollArea } from '@/components/ui/scroll-area'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { SiteHeader } from '@/components/site-header'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { cn } from '@/lib/utils'
import { createFileRoute, Link, Outlet } from '@tanstack/react-router'
import { getHostChatsQueryOptions } from '@/data/chat.functions'
import { useSuspenseQuery } from '@tanstack/react-query'
import { MessagesSquare } from 'lucide-react'
import { useState, useEffect } from 'react'

function useMinuteTick() {
  const [, setTick] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 60_000)
    return () => clearInterval(id)
  }, [])
}

export const Route = createFileRoute('/host/chats')({
  component: RouteComponent,
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(getHostChatsQueryOptions())
  },
})

export function timeAgo(date: Date) {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  const weeks = Math.floor(days / 7)
  if (weeks < 4) return `${weeks}w ago`
  const months = Math.floor(days / 30)
  if (months < 12) return `${months}mo ago`
  const years = Math.floor(months / 12)
  if (years < 2) return `${years}y ago`
  return date.toLocaleDateString('en-US', {
    month: '2-digit',
    day: '2-digit',
    year: '2-digit',
  })
}

function RouteComponent() {
  const { data: chats } = useSuspenseQuery(getHostChatsQueryOptions())
  useMinuteTick()

  return (
    <>
      <SiteHeader title="Messages" />
      <div className="@container/main flex flex-1 overflow-hidden">
        {/* Conversations list */}
        <div className="hidden w-72 shrink-0 flex-col overflow-hidden @3xl/main:flex">
          <div className="px-4 py-3">
            <h2 className="text-sm font-semibold">Messages</h2>
          </div>
          <ScrollArea
            className="flex flex-1 flex-col gap-2"
            viewportClassName=" [&>div]:!block"
          >
            {chats.length === 0 ? (
              <div className="px-2 py-8">
                <Empty>
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <MessagesSquare />
                    </EmptyMedia>
                    <EmptyTitle>No messages yet</EmptyTitle>
                    <EmptyDescription>
                      Tenants messages will appear here.
                    </EmptyDescription>
                  </EmptyHeader>
                </Empty>
              </div>
            ) : (
              <div className="flex flex-col gap-1 pl-2">
                {chats.map((chat) => {
                  const tenantName = chat.tenant.name
                  const lastMessage = chat.messages.at(0)
                  const unreadDisplay =
                    chat.unreadCount >= 10 ? '9+' : chat.unreadCount

                  return (
                    <Link
                      key={chat.id}
                      to="/host/chats/$id"
                      params={{ id: chat.id }}
                      className={cn(
                        'hover:bg-sidebar-accent/20 flex w-full items-start gap-3 rounded-xl px-3 py-3 text-left transition-colors',
                      )}
                      activeProps={{ className: 'bg-sidebar-accent/20' }}
                    >
                      <Avatar className="mt-0.5 size-9 shrink-0">
                        <AvatarImage src={chat.tenant.image || undefined} />
                        <AvatarFallback>{tenantName[0]}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1 overflow-hidden">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-sm font-medium">
                            {tenantName}
                          </span>
                          {lastMessage && (
                            <span className="text-muted-foreground shrink-0 text-xs">
                              {timeAgo(lastMessage.createdAt)}
                            </span>
                          )}
                        </div>
                        <p className="text-muted-foreground truncate text-xs">
                          {chat.listing.name}
                        </p>
                        <p className="text-muted-foreground truncate text-xs">
                          {lastMessage
                            ? lastMessage.senderId !== chat.tenantId
                              ? `You: ${lastMessage.content}`
                              : lastMessage.content
                            : 'No messages yet'}
                        </p>
                      </div>
                      {chat.unreadCount > 0 && (
                        <span className="bg-primary text-primary-foreground mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-medium">
                          {unreadDisplay}
                        </span>
                      )}
                    </Link>
                  )
                })}
              </div>
            )}
          </ScrollArea>
        </div>
        {/* Thread */}
        <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-hidden p-2">
          <div className="bg-muted/50 flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border">
            <Outlet />
          </div>
        </div>
      </div>
    </>
  )
}
