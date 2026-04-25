import { Button } from '@/components/ui/button'
import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowLeft, SearchX } from 'lucide-react'
import { useEffect } from 'react'
import {
  chatKeys,
  getChatQueryOptions,
  getHostChatsQueryOptions,
  sendMessageFn,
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

export const Route = createFileRoute('/host/chats/$id')({
  notFoundComponent: NotFoundComponent,
  component: RouteComponent,
  loader: async ({ context, params }) => {
    await context.queryClient.ensureQueryData(getChatQueryOptions(params.id))
  },
  remountDeps: ({ params }) => [params.id],
  ssr: 'data-only',
  wrapInSuspense: true,
  pendingComponent: PendingComponent,
})

function PendingComponent() {
  return <Skeleton className="flex-1 rounded-2xl" />
}

function RouteComponent() {
  const { id } = Route.useParams()
  const { session } = Route.useRouteContext()
  const queryClient = useQueryClient()
  const chatQueryOptions = getChatQueryOptions(id)
  const { data: chat } = useSuspenseQuery(chatQueryOptions)
  const tenantOnline = useIsUserOnline(chat.tenantId)
  const { otherPartyTyping, setOtherPartyTyping, typingTimeoutRef } =
    useChatChannel(id, {
      detail: chatKeys.detail(id),
      lists: chatKeys.lists(),
    })

  const {
    mutateAsync: send,
    isPending,
    variables,
    submittedAt,
  } = useMutation({
    mutationFn: (content: string) =>
      sendMessageFn({ data: { chatId: id, content } }),
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: getHostChatsQueryOptions().queryKey,
      })
      return queryClient.invalidateQueries({
        queryKey: chatQueryOptions.queryKey,
      })
    },
  })

  useEffect(() => {
    clearTimeout(typingTimeoutRef.current)
    setOtherPartyTyping(false)
  }, [chat.messages.length, isPending])

  return (
    <ChatThread
      chatId={id}
      otherParty={chat.tenant}
      listingName={chat.listing.name}
      messages={chat.messages}
      currentUserId={session.user.id}
      isPending={isPending}
      variables={variables}
      submittedAt={submittedAt}
      otherPartyTyping={otherPartyTyping}
      otherPartyOnline={tenantOnline}
      onSend={send}
    />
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
            <Link to="/host/chats">
              <ArrowLeft />
              Take me back
            </Link>
          </Button>
        </EmptyContent>
      </Empty>
    </div>
  )
}
