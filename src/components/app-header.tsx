import {
  ChevronDownIcon,
  HeartIcon,
  HomeIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  SearchIcon,
  ShieldIcon,
  UserIcon,
} from 'lucide-react'
import { useState, useTransition } from 'react'
import {
  Link,
  useNavigate,
  useRouter,
  useRouterState,
  useSearch,
} from '@tanstack/react-router'
import { authClient } from '@/lib/auth-client'
import { cn } from '@/lib/utils'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/components/ui/input-group'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import type { User as UserType } from 'better-auth'

type User = UserType & { role?: string | null }

type Props = {
  user: User
}

export function AppHeader({ user }: Props) {
  const pathname = useRouterState({ select: (s) => s.location.pathname })

  return (
    <header className="border-border bg-background sticky top-0 z-50 border-b py-4 opacity-100 transition-opacity duration-1000 starting:opacity-25">
      <div className="relative mx-auto flex min-h-10 max-w-7xl items-center justify-between px-4">
        <Link className="inline-flex items-end gap-x-1" to="/home">
          <img src="/logo.svg" className="-mt-2 size-8" alt="logo" />
          <h1 className="text-xl leading-none">Bevy</h1>
        </Link>
        <SearchInput pathname={pathname} />
        <div className="flex items-center gap-x-2">
          <Link to="/favorites" search={{ from: pathname }}>
            <Button className="rounded-full" size="icon-lg" variant="outline">
              <HeartIcon />
            </Button>
          </Link>
          <Separator className="my-4.5" orientation="vertical" />
          <UserProfile className="-ml-2.5" user={user} pathname={pathname} />
        </div>
      </div>
    </header>
  )
}

function SearchInput({ pathname }: { pathname: string }) {
  const navigate = useNavigate()
  const search = useSearch({ strict: false })
  const [query, setQuery] = useState(search.q ?? '')

  function handleSubmit(e: React.ChangeEvent) {
    e.preventDefault()
    if (query.trim().length === 0) return
    navigate({
      to: '/search',
      search: { q: query.trim(), from: search.from ?? pathname },
    })
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
    >
      <InputGroup className="w-md rounded-full px-1">
        <InputGroupInput
          id="search-listing"
          autoComplete="off"
          placeholder="Search Listings"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <InputGroupAddon align="inline-end">
          <SearchIcon />
        </InputGroupAddon>
      </InputGroup>
    </form>
  )
}

type UserProfileProps = {
  user: User
  className?: string
}

function UserProfile({
  user,
  className,
  pathname,
}: UserProfileProps & { pathname: string }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [logoutOpen, setLogoutOpen] = useState(false)

  const initials = user.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            className={cn(
              'hover:bg-muted/50! flex h-fit items-center justify-start gap-x-2 rounded-full py-2.5',
              className,
            )}
          >
            <Avatar size="lg">
              <AvatarImage src={user.image ?? undefined} alt={initials} />
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
            <span className="select-none">
              <p className="text-muted-foreground text-xs">Hi, Welcome</p>
              <h2 className="max-w-40 truncate text-sm">{user.name}</h2>
            </span>
            <ChevronDownIcon className="text-muted-foreground size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="" align="end">
          <DropdownMenuGroup>
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/profile" search={{ from: pathname }}>
                <UserIcon />
                Profile
              </Link>
            </DropdownMenuItem>
            {(user.role === 'host' || user.role === 'admin') && (
              <DropdownMenuItem asChild>
                <Link to="/host">
                  <LayoutDashboardIcon />
                  Host Dashboard
                </Link>
              </DropdownMenuItem>
            )}
            {user.role === 'admin' && (
              <DropdownMenuItem asChild>
                <Link to="/admin">
                  <ShieldIcon />
                  Admin Dashboard
                </Link>
              </DropdownMenuItem>
            )}
            {user.role !== 'host' && user.role !== 'admin' && (
              <DropdownMenuItem asChild>
                <Link to="/become-a-host">
                  <HomeIcon />
                  Become a Host
                </Link>
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setLogoutOpen(true)}
            >
              <LogOutIcon />
              Logout
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={logoutOpen} onOpenChange={setLogoutOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sign out</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to sign out?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={isPending}
              onClick={() => {
                startTransition(async () => {
                  await authClient.signOut()
                  await router.invalidate()
                })
              }}
            >
              Sign out
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
