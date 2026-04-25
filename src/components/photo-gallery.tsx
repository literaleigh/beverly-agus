import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel'

export function PhotoGallery({
  listingId,
  listingName,
  images,
}: {
  listingId: string
  listingName: string
  images: string[] | null
}) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const imgs = images?.length ? images : []
  const displayed = imgs.slice(0, 3)
  const remaining = imgs.length - displayed.length
  const placeholders = Array.from({ length: Math.max(0, 2 - displayed.length) })

  return (
    <section
      className="grid grid-cols-3 grid-rows-2 gap-4"
      aria-label={`${listingName} photo gallery`}
    >
      {displayed.map((src, i) => (
        <div
          style={{ viewTransitionName: i === 0 ? listingId : undefined }}
          key={`${listingId}-img-${i}`}
          className="bg-muted relative col-span-1 row-span-1 scale-100 overflow-hidden rounded-2xl opacity-100 transition-[scale_opacity] duration-500 ease-out first:col-span-2 first:row-span-2 first:transition-opacity starting:scale-90 starting:opacity-0"
        >
          <img
            src={src}
            className="aspect-video size-full object-cover object-center"
            alt={`${listingName} - image ${i + 1} of ${imgs.length}`}
          />
          {i === displayed.length - 1 && remaining > 0 && (
            <button
              onClick={() => setIsDialogOpen((prev) => !prev)}
              className="absolute inset-0 cursor-pointer content-center bg-gray-500/75 text-center text-4xl font-semibold text-white"
            >
              {remaining}+
            </button>
          )}
        </div>
      ))}
      {placeholders.map((_, i) => (
        <div
          key={`placeholder-${i}`}
          className="bg-muted col-span-1 row-span-1 rounded-2xl"
        />
      ))}
      <Dialog onOpenChange={setIsDialogOpen} open={isDialogOpen}>
        <DialogContent showCloseButton={false} className="min-w-5xl px-0">
          <Carousel opts={{ align: 'center', loop: true }} className="w-full">
            <CarouselContent className="-ml-(--carousel-gap) [--carousel-gap:--spacing(6)]">
              {imgs.map((src, i) => (
                <CarouselItem
                  key={i}
                  className="basis-[calc(100%-calc(var(--carousel-gap)*4))] pl-(--carousel-gap)"
                >
                  <div>
                    <Card className="p-0">
                      <CardContent className="flex aspect-video items-center justify-center p-0">
                        <img
                          src={src}
                          className="aspect-video size-full object-cover object-center"
                          alt={`${listingName} - image ${i + 1} of ${imgs.length}`}
                        />
                      </CardContent>
                    </Card>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious />
            <CarouselNext />
          </Carousel>
        </DialogContent>
      </Dialog>
    </section>
  )
}
