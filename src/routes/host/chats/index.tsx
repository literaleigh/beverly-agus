import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { createFileRoute } from '@tanstack/react-router'
import { MessageSquareX } from 'lucide-react'

export const Route = createFileRoute('/host/chats/')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center">
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <MessageSquareX />
          </EmptyMedia>
          <EmptyTitle>No conversation selected</EmptyTitle>
          <EmptyDescription>
            Choose a conversation from the list to start messaging.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    </div>
  )
}
