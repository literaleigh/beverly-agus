import { useLocation } from '@tanstack/react-router'
import { useState } from 'react'
import {
  CheckIcon,
  ChevronLeftIcon,
  CopyIcon,
  HeartIcon,
  ShareIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ButtonGroup, ButtonGroupText } from '@/components/ui/button-group'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { clientEnv } from '@/env/client'
import { cn } from '@/lib/utils'

export function ActionButtons({
  isFaved,
  onBack,
  onToggleFave,
}: {
  isFaved: boolean
  onBack: () => void
  onToggleFave: () => void
}) {
  const location = useLocation()
  const fullUrl = new URL(
    location.publicHref,
    clientEnv.VITE_BETTER_AUTH_URL,
  ).toString()
  const [isCopied, setIsCopied] = useState(false)

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(fullUrl)
    setIsCopied(true)
    setTimeout(() => setIsCopied(false), 2000)
  }

  return (
    <div className="flex gap-x-2.5">
      <Button
        onClick={onBack}
        variant="outline"
        aria-label="Go back to previous page"
      >
        <ChevronLeftIcon aria-hidden="true" />
        Back
      </Button>
      <Button
        className="ml-auto"
        variant="outline"
        aria-label={isFaved ? 'Remove from favorites' : 'Add to favorites'}
        aria-pressed={isFaved}
        onClick={onToggleFave}
      >
        <HeartIcon
          aria-hidden="true"
          className={cn(
            isFaved &&
              'fill-rose-500 text-rose-500 dark:fill-rose-400 dark:text-rose-400',
          )}
        />
        Favorite
      </Button>
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="outline" aria-label="Share this listing">
            <ShareIcon aria-hidden="true" />
            Share
          </Button>
        </DialogTrigger>
        <DialogContent className="min-w-lg">
          <DialogHeader>
            <DialogTitle>Share</DialogTitle>
            <DialogDescription>
              Copy the link below to share this listing with others.
            </DialogDescription>
          </DialogHeader>
          <ButtonGroup className="flex w-full">
            <ButtonGroupText className="w-0 flex-1 font-mono">
              <span className="truncate">{fullUrl}</span>
            </ButtonGroupText>
            <Button onClick={copyToClipboard} variant="outline">
              {isCopied ? <CheckIcon /> : <CopyIcon />}
            </Button>
          </ButtonGroup>
        </DialogContent>
      </Dialog>
    </div>
  )
}
