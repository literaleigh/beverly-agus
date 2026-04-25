import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/components/ui/input-group'
import { cn } from '@/lib/utils'
import { Check, Clock3, Eye, Send } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import type { SubmitEvent } from 'react'
import { triggerTypingFn } from '@/data/chat.functions'
import { ScrollArea } from '@/components/ui/scroll-area'
import { getClientPusher } from '@/lib/pusher'
import { useThrottledCallback } from '@tanstack/react-pacer'
import { format } from 'date-fns'
import type { chat, listing, message } from '@/db/schema'
import type { User } from 'better-auth'

type Message = typeof message.$inferSelect
type ChatId = Pick<typeof chat.$inferSelect, 'id'>['id']
type ListingName = Pick<typeof listing.$inferSelect, 'name'>['name']
type CurrentUserId = Pick<User, 'id'>['id']

interface ChatThreadProps {
  chatId: ChatId
  otherParty: User
  listingName: ListingName
  messages: Message[]
  currentUserId: CurrentUserId
  isPending: boolean
  variables: string | undefined
  submittedAt: number
  otherPartyTyping: boolean
  otherPartyOnline: boolean
  onSend: (content: string) => void
}

export function ChatThread({
  chatId,
  otherParty,
  listingName,
  messages,
  currentUserId,
  isPending,
  variables,
  submittedAt,
  otherPartyTyping,
  otherPartyOnline,
  onSend,
}: ChatThreadProps) {
  const [input, setInput] = useState('')
  const bottomEl = useRef<HTMLDivElement>(null)
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const isAtBottomRef = useRef(true)

  useEffect(() => {
    const viewport = scrollAreaRef.current?.querySelector<HTMLElement>(
      '[data-slot="scroll-area-viewport"]',
    )
    if (!viewport) return
    const onScroll = () => {
      isAtBottomRef.current =
        viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight < 50
    }
    viewport.addEventListener('scroll', onScroll, { passive: true })
    return () => viewport.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    bottomEl.current?.scrollIntoView({ behavior: 'instant' })
  }, [])

  useEffect(() => {
    if (isAtBottomRef.current)
      bottomEl.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length, isPending])

  function handleSend(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!input.trim()) return
    onSend(input.trim())
    setInput('')
  }

  const triggerTyping = useThrottledCallback(
    () => {
      const socketId = getClientPusher().connection.socket_id
      triggerTypingFn({ data: { chatId, socketId } })
    },
    { wait: 5000 },
  )

  return (
    <>
      {/* Thread header */}
      <div className="flex items-center gap-3 border-b px-4 py-3">
        <Avatar className="size-8">
          <AvatarImage src={otherParty.image ?? undefined} />
          <AvatarFallback>{otherParty.name[0]}</AvatarFallback>
        </Avatar>
        <div>
          <div className="flex items-center gap-2">
            <p className="text-sm font-medium">{otherParty.name}</p>
            {otherPartyOnline && (
              <span className="relative flex size-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
              </span>
            )}
          </div>
          <p className="text-muted-foreground text-xs">{listingName}</p>
        </div>
      </div>
      <ScrollArea
        ref={scrollAreaRef}
        className="relative min-h-0 flex-1"
        viewportClassName="absolute inset-0 px-4 pt-4 pb-4 [scrollbar-gutter:stable]"
      >
        <div className="flex flex-col gap-(--gap) [--gap:--spacing(3)]">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                'flex flex-col gap-1',
                msg.senderId === currentUserId ? 'items-end' : 'items-start',
              )}
            >
              <div
                className={cn(
                  'max-w-xs rounded-2xl px-4 py-2 text-sm',
                  msg.senderId === currentUserId
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted',
                )}
              >
                {msg.content}
              </div>
              <div className="text-muted-foreground flex items-center gap-1 text-xs">
                <span>{format(msg.createdAt, 'hh:mm a')}</span>
                {msg.senderId === currentUserId &&
                  (msg.readAt ? (
                    <Eye className="size-3" />
                  ) : (
                    <Check className="size-3" />
                  ))}
              </div>
            </div>
          ))}
          {isPending && (
            <div
              key={String(submittedAt)}
              className="flex flex-col items-end gap-1"
            >
              <div className="bg-primary text-primary-foreground max-w-xs rounded-2xl px-4 py-2 text-sm">
                {variables}
              </div>
              <div className="text-muted-foreground flex items-center gap-1 text-xs">
                <Clock3 className="size-3" />
              </div>
            </div>
          )}
          <div ref={bottomEl} />
        </div>
      </ScrollArea>
      {otherPartyTyping && (
        <div className="px-4 py-1">
          <div className="bg-muted text-muted-foreground flex w-fit items-center gap-1 rounded-2xl px-4 py-2 opacity-100 transition-[opacity,translate] duration-200 starting:opacity-0">
            <span className="size-1.5 animate-bounce rounded-full bg-current" />
            <span className="size-1.5 animate-bounce rounded-full bg-current delay-100" />
            <span className="size-1.5 animate-bounce rounded-full bg-current delay-200" />
          </div>
        </div>
      )}
      {/* Input */}
      <form onSubmit={handleSend} className="border-t px-4 py-3">
        <InputGroup className="dark:bg-background/70 h-12 rounded-xl">
          <InputGroupInput
            value={input}
            onChange={(e) => {
              setInput(e.target.value)
              triggerTyping()
            }}
            placeholder="Type a message..."
          />
          <InputGroupAddon align="inline-end">
            <Button
              type="submit"
              variant="default"
              size="icon"
              disabled={!input.trim()}
            >
              <Send data-icon />
            </Button>
          </InputGroupAddon>
        </InputGroup>
      </form>
    </>
  )
}
