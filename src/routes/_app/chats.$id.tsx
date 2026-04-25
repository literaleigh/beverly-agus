import { Button } from '@/components/ui/button'
import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowLeft, SearchX } from 'lucide-react'
import { useEffect } from 'react'
import {
  tenantChatKeys,
  getTenantChatQueryOptions,
  tenantSendMessageFn,
} from '@/data/chat.functions'
import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from '@tanstack/react-query'
import { useIsUserOnline } from '@/stores/chat-store'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { Skeleton } from '@/components/ui/skeleton'
import { ChatThread } from '@/components/chat-thread'
import { useChatChannel } from '@/components/use-chat-channel'

export const Route = createFileRoute('/_app/chats/$id')({
  notFoundComponent: NotFoundComponent,
  component: RouteComponent,
  loader: async ({ context, params }) => {
    await context.queryClient.ensureQueryData(
      getTenantChatQueryOptions(params.id),
    )
  },
  remountDeps: ({ params }) => [params.id],
  ssr: 'data-only',
  wrapInSuspense: true,
  pendingComponent: PendingComponent,
})

function RouteComponent() {
  const { id } = Route.useParams()
  const { session } = Route.useRouteContext()
  const queryClient = useQueryClient()
  const chatQueryOptions = getTenantChatQueryOptions(id)
  const { data: chat } = useSuspenseQuery(chatQueryOptions)
  const hostOnline = useIsUserOnline(chat.hostId)
  const { otherPartyTyping, setOtherPartyTyping, typingTimeoutRef } =
    useChatChannel(id, {
      detail: tenantChatKeys.detail(id),
      lists: tenantChatKeys.lists(),
    })

  const {
    mutateAsync: send,
    isPending,
    variables,
    submittedAt,
  } = useMutation({
    mutationFn: (content: string) =>
      tenantSendMessageFn({ data: { chatId: id, content } }),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: chatQueryOptions.queryKey }),
  })

  useEffect(() => {
    clearTimeout(typingTimeoutRef.current)
    setOtherPartyTyping(false)
  }, [chat.messages.length, isPending])

  return (
    <div className="absolute inset-0 flex flex-col p-2">
      <div className="bg-muted/50 mx-auto flex w-full max-w-2xl flex-1 flex-col overflow-hidden rounded-2xl border">
        <ChatThread
          chatId={id}
          otherParty={chat.host}
          listingName={chat.listing.name}
          messages={chat.messages}
          currentUserId={session.user.id}
          isPending={isPending}
          variables={variables}
          submittedAt={submittedAt}
          otherPartyTyping={otherPartyTyping}
          otherPartyOnline={hostOnline}
          onSend={send}
        />
      </div>
    </div>
  )
}

function NotFoundComponent() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center">
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <SearchX />
          </EmptyMedia>
          <EmptyTitle>Conversation not found</EmptyTitle>
          <EmptyDescription>
            This conversation may have been deleted or the link is no longer
            valid.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button asChild variant="outline" size="sm">
            <Link to="/home">
              <ArrowLeft />
              Take me back
            </Link>
          </Button>
        </EmptyContent>
      </Empty>
    </div>
  )
}

function PendingComponent() {
  return (
    <div className="absolute inset-0 flex flex-col p-2">
      <Skeleton className="mx-auto w-full max-w-2xl flex-1 rounded-2xl" />
    </div>
  )
}
