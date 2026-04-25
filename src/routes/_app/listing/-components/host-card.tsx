import { useTransition } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { MailIcon, MessageCircleIcon, PhoneIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from '@/components/ui/item'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { getInitials } from '@/lib/utils'
import { getOrCreateChatFn } from '@/data/chat.functions'

export function HostCard({
  host,
  listingId,
}: {
  host: {
    id: string
    name: string
    image: string | null
    email: string
    phone: string | null
    address: string | null
  }
  listingId: string
}) {
  const navigate = useNavigate()
  const [isPending, startTransition] = useTransition()

  const handleMessage = () => {
    startTransition(async () => {
      const chat = await getOrCreateChatFn({ data: { hostId: host.id, listingId } })
      navigate({ to: '/chats/$id', params: { id: chat.id } })
    })
  }
  return (
    <Card size="sm" className="shadow-none dark:ring-0">
      <CardHeader>
        <Item variant="default" className="p-0">
          <ItemMedia>
            <Avatar size="lg">
              <AvatarImage
                src={host.image ?? undefined}
                alt={`${host.name}'s profile picture`}
              />
              <AvatarFallback aria-label={host.name}>
                {getInitials(host.name)}
              </AvatarFallback>
            </Avatar>
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{host.name}</ItemTitle>
            {host.address && <ItemDescription>{host.address}</ItemDescription>}
          </ItemContent>
        </Item>
      </CardHeader>
      <CardContent className="space-y-2 px-0! *:not-[&_div]:px-3">
        {host.phone && (
          <>
            <span className="flex items-center justify-between">
              <p className="text-muted-foreground flex items-center gap-1.5 [&_svg]:size-4">
                <PhoneIcon aria-hidden="true" />
                Phone Number
              </p>
              <a
                href={`tel:${host.phone}`}
                className="font-semibold hover:underline"
                aria-label={`Call ${host.name} at ${host.phone}`}
              >
                {host.phone}
              </a>
            </span>
          </>
        )}
        <span className="flex items-center justify-between">
          <p className="text-muted-foreground flex items-center gap-1.5 [&_svg]:size-4">
            <MailIcon aria-hidden="true" />
            Email Address
          </p>
          <a
            href={`mailto:${host.email}`}
            className="font-semibold hover:underline"
            aria-label={`Email ${host.name} at ${host.email}`}
          >
            {host.email}
          </a>
        </span>
      </CardContent>
      <CardFooter>
        <Button
          className="w-full rounded-full"
          aria-label={`Send a message to ${host.name}`}
          onClick={handleMessage}
          disabled={isPending}
        >
          <MessageCircleIcon aria-hidden="true" />
          {isPending ? 'Opening...' : 'Message Host'}
        </Button>
      </CardFooter>
    </Card>
  )
}
