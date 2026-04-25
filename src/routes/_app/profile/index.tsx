import { createFileRoute, Link, useRouter } from '@tanstack/react-router'
import { format, formatDistance } from 'date-fns'
import { useState } from 'react'
import {
  CameraIcon,
  CrownIcon,
  LoaderIcon,
  MailIcon,
  PenIcon,
  UserIcon,
} from 'lucide-react'
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from '@/components/ui/item'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Field, FieldLabel } from '@/components/ui/field'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { getInitials } from '@/lib/utils'
import { authClient } from '@/lib/auth-client'

export const Route = createFileRoute('/_app/profile/')({
  component: RouteComponent,
})

function RouteComponent() {
  const { session } = Route.useRouteContext()
  const user = session.user
  const router = useRouter()
  const joinYear = format(user.createdAt, 'yyyy')
  const timeActive = formatDistance(user.createdAt, new Date(), {
    addSuffix: false,
  })

  const [isEditing, setIsEditing] = useState(false)
  const [name, setName] = useState(user.name)
  const [phone, setPhone] = useState(user.phone ?? '')
  const [address, setAddress] = useState(user.address ?? '')
  const [isSaving, setIsSaving] = useState(false)

  const [newEmail, setNewEmail] = useState('')
  const [emailDialogOpen, setEmailDialogOpen] = useState(false)
  const [emailSubmitted, setEmailSubmitted] = useState(false)
  const [isChangingEmail, setIsChangingEmail] = useState(false)

  const handleSave = async () => {
    setIsSaving(true)
    try {
      await authClient.updateUser({ name, phone, address })
      await router.invalidate()
      setIsEditing(false)
    } catch (error) {
      console.error('Failed to update profile:', error)
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    setName(user.name)
    setPhone(user.phone ?? '')
    setAddress(user.address ?? '')
    setIsEditing(false)
  }

  const handleChangeEmail = async () => {
    setIsChangingEmail(true)
    try {
      await authClient.changeEmail({ newEmail })
      setEmailSubmitted(true)
    } catch (error) {
      console.error('Failed to change email:', error)
    } finally {
      setIsChangingEmail(false)
    }
  }

  return (
    <div className="min-w-0 flex-1 space-y-4 px-6 py-6">
      <h1 className="text-xl font-medium">My Profile</h1>
      <Item variant="muted">
        <ItemMedia>
          <div className="relative">
            <Avatar className="size-24">
              <AvatarImage src={user.image ?? undefined} />
              <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
            </Avatar>
            <Button
              size="icon"
              className="absolute -right-1 -bottom-1 cursor-pointer rounded-full shadow-sm"
            >
              <CameraIcon className="size-4" />
            </Button>
          </div>
        </ItemMedia>
        <ItemContent className="min-w-0 gap-0">
          <ItemTitle className="line-clamp-none w-full truncate text-lg">
            {user.name}
          </ItemTitle>
          <ItemDescription className="line-clamp-none w-full truncate">
            {user.email}
          </ItemDescription>
          <ItemDescription className="italic">
            Joined {joinYear}
          </ItemDescription>
        </ItemContent>
        <ItemActions className="ml-auto">
          <Dialog
            open={emailDialogOpen}
            onOpenChange={(open) => {
              setEmailDialogOpen(open)
              if (!open) {
                setNewEmail('')
                setEmailSubmitted(false)
              }
            }}
          >
            <DialogTrigger asChild>
              <Button size="sm" variant="outline" className="rounded-full">
                <MailIcon />
                Change Email
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Change Email</DialogTitle>
                <DialogDescription>
                  {emailSubmitted
                    ? 'A verification link has been sent to your new email address. Please check your inbox to confirm the change.'
                    : 'Enter your new email address. A verification email will be sent to confirm the change.'}
                </DialogDescription>
              </DialogHeader>
              {!emailSubmitted && (
                <div className="py-4">
                  <Field>
                    <FieldLabel>New Email</FieldLabel>
                    <Input
                      type="email"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      placeholder="new@example.com"
                    />
                  </Field>
                </div>
              )}
              <DialogFooter>
                {emailSubmitted ? (
                  <DialogClose asChild>
                    <Button variant="outline">Done</Button>
                  </DialogClose>
                ) : (
                  <>
                    <DialogClose asChild>
                      <Button variant="outline">Cancel</Button>
                    </DialogClose>
                    <Button
                      onClick={handleChangeEmail}
                      disabled={!newEmail || isChangingEmail}
                    >
                      {isChangingEmail ? (
                        <LoaderIcon className="size-4 animate-spin" />
                      ) : null}
                      Send Verification
                    </Button>
                  </>
                )}
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </ItemActions>
      </Item>
      {user.role !== 'host' && user.role !== 'admin' && (
        <Item variant="muted" className="py-0 pl-0!">
          <ItemMedia
            className="size-20 translate-none! rounded-r-none!"
            variant="image"
          >
            <img
              src={`https://avatar.vercel.sh/bevy`}
              alt="Become a host"
              className="object-cover grayscale"
            />
          </ItemMedia>
          <ItemContent>
            <ItemTitle className="line-clamp-1">Become a host</ItemTitle>
            <ItemDescription>Share your space and earn</ItemDescription>
          </ItemContent>
          <ItemActions className="flex-none text-center">
            <Button
              size="sm"
              variant="outline"
              className="rounded-full"
              asChild
            >
              <Link to="/become-a-host">
                <CrownIcon />
                Upgrade to Host
              </Link>
            </Button>
          </ItemActions>
        </Item>
      )}
      <Card size="sm" className="bg-muted/50 rounded-md shadow-none ring-0">
        <CardHeader className="flex items-center">
          <CardTitle className="inline-flex flex-1 items-center gap-x-1 [&_svg]:size-4">
            <UserIcon />
            Profile Information
          </CardTitle>
          <CardAction>
            {isEditing ? (
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-full"
                  onClick={handleCancel}
                  disabled={isSaving}
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  className="rounded-full"
                  onClick={handleSave}
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <LoaderIcon className="size-4 animate-spin" />
                  ) : null}
                  Save
                </Button>
              </div>
            ) : (
              <Button
                size="sm"
                variant="outline"
                className="rounded-full"
                onClick={() => setIsEditing(true)}
              >
                <PenIcon />
                Edit
              </Button>
            )}
          </CardAction>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4 px-8!">
          <div>
            <h2 className="text-muted-foreground text-xs leading-loose">
              Name
            </h2>
            {isEditing ? (
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-8 text-sm"
              />
            ) : (
              <p className="truncate text-sm">{user.name}</p>
            )}
          </div>
          <div>
            <h2 className="text-muted-foreground text-xs leading-loose">
              Address
            </h2>
            {isEditing ? (
              <Input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Enter your address"
                className="h-8 text-sm"
              />
            ) : (
              <p className="truncate text-sm">{user.address || 'Not set'}</p>
            )}
          </div>
          <div>
            <h2 className="text-muted-foreground text-xs leading-loose">
              Phone Number
            </h2>
            {isEditing ? (
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter your phone number"
                className="h-8 text-sm"
              />
            ) : (
              <p className="truncate text-sm">{user.phone || 'Not set'}</p>
            )}
          </div>
          <div>
            <h2 className="text-muted-foreground text-xs leading-loose">
              Time Active
            </h2>
            <p className="truncate text-sm">{timeActive}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
