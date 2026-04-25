import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { StarIcon, StickerIcon } from 'lucide-react'
import { upsertListingReviewMutationOptions } from '@/data/listing-reviews.functions'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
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
import { Field, FieldLabel } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

const ratingPhrases: Record<number, string> = {
  1: 'Awful',
  2: 'Bad',
  3: 'Fine',
  4: 'Good',
  5: 'Excellent',
}

export function RatingCard({
  listingId,
  slug,
  rating,
  message,
}: {
  listingId: string
  slug: string
  rating: number | null
  message: string | null
}) {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [draftRating, setDraftRating] = useState<number>(rating ?? 0)
  const [draftMessage, setDraftMessage] = useState(message ?? '')
  const hasUserRating = rating != null
  const mutation = useMutation(upsertListingReviewMutationOptions({ slug }))

  const resetDraft = () => {
    setDraftRating(rating ?? 0)
    setDraftMessage(message ?? '')
  }

  const handleOpenChange = (open: boolean) => {
    setDialogOpen(open)
    resetDraft()
  }

  return (
    <Card size="sm" className="shadow-none dark:ring-0">
      <CardHeader className="text-center">
        <CardTitle className="flex items-center justify-center gap-x-1 text-lg! font-bold">
          <StickerIcon className="inline size-5" />
          How was the stay?
        </CardTitle>
        <CardDescription>Your feedback helps improve listings</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="mx-auto flex w-fit flex-row-reverse">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="p-0.5 px-2 first:pe-0 last:ps-0" aria-hidden>
              <StarIcon
                aria-hidden
                className={cn(
                  'size-6',
                  i >= 5 - (rating ?? 0) && 'fill-yellow-400 text-yellow-400',
                )}
              />
            </div>
          ))}
        </div>
      </CardContent>
      <CardFooter>
        <Dialog open={dialogOpen} onOpenChange={handleOpenChange}>
          <DialogTrigger asChild>
            <Button variant="default" className="w-full rounded-full">
              <StarIcon aria-hidden="true" />
              {hasUserRating ? 'Update Review' : 'Rate Listing'}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {hasUserRating ? 'Update Review' : 'Leave a Review'}
              </DialogTitle>
              <DialogDescription>
                Optionally add a message to go with your {draftRating || 'new'}-star
                {' '}rating.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="group mx-auto flex w-fit flex-row-reverse">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setDraftRating(5 - i)}
                      className={cn(
                        'cursor-pointer p-0.5 px-2 first:pe-0 last:ps-0',
                        i >= 5 - draftRating
                          ? 'text-yellow-400'
                          : 'text-foreground',
                      )}
                      aria-label={`${5 - i} star${5 - i !== 1 ? 's' : ''}`}
                    >
                      <StarIcon
                        className={cn(
                          'size-6',
                          i >= 5 - draftRating && 'fill-current',
                        )}
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
                {draftRating > 0 && (
                  <p className="text-center text-sm font-semibold">
                    {ratingPhrases[draftRating]}
                  </p>
                )}
              </div>
              <Field>
                <FieldLabel>Message (optional)</FieldLabel>
                <Textarea
                  value={draftMessage}
                  onChange={(e) => setDraftMessage(e.target.value)}
                  placeholder="Share your experience..."
                  maxLength={500}
                  rows={4}
                />
              </Field>
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <Button
                disabled={draftRating === 0 || mutation.isPending}
                onClick={async () => {
                  await mutation.mutateAsync({
                    listingId,
                    rating: draftRating,
                    message: draftMessage || null,
                  })
                  setDialogOpen(false)
                }}
              >
                {hasUserRating ? 'Update Review' : 'Submit Review'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardFooter>
    </Card>
  )
}
