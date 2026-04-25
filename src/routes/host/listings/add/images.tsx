import { createFileRoute } from '@tanstack/react-router'
import { useStore } from '@tanstack/react-store'
import { useState } from 'react'
import { XIcon } from 'lucide-react'
import { DndContext, closestCenter } from '@dnd-kit/core'
import type { DragEndEvent } from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { addListingStore } from '@/store/add-listing-store'
import type { UploadedImage } from '@/store/add-listing-store'
import { getListingImageUploadUrl } from '@/data/listings.functions'
import {
  Dropzone,
  DropzoneContent,
  DropzoneEmptyState,
} from '@/components/kibo-ui/dropzone'
import { Spinner } from '@/components/ui/spinner'
import { Button } from '@/components/ui/button'

export const Route = createFileRoute('/host/listings/add/images')({
  component: RouteComponent,
})

async function uploadImage(file: File): Promise<UploadedImage> {
  const { uploadUrl, key, publicUrl } = await getListingImageUploadUrl({
    data: { filename: file.name },
  })

  const response = await fetch(uploadUrl, {
    method: 'PUT',
    body: file,
    headers: { 'Content-Type': file.type },
  })

  if (!response.ok) throw new Error('Failed to upload image')

  return { url: publicUrl, key }
}

function SortableImage({
  img,
  onRemove,
}: {
  img: UploadedImage
  onRemove: () => void
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: img.key,
  })

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
      }}
      className="relative aspect-square cursor-grab overflow-hidden rounded-md active:cursor-grabbing"
      {...attributes}
      {...listeners}
    >
      <img src={img.url} alt="Listing" className="h-full w-full object-cover" />
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className="absolute top-1 right-1 rounded-full bg-black/50 text-white hover:bg-black/70"
        onClick={(e) => {
          e.stopPropagation()
          onRemove()
        }}
        onPointerDown={(e) => e.stopPropagation()}
      >
        <XIcon className="size-3" />
      </Button>
    </div>
  )
}

function RouteComponent() {
  const uploadedImages = useStore(addListingStore, (s) => s.uploadedImages)
  const images = useStore(addListingStore, (s) => s.images)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)

  const handleDrop = async (acceptedFiles: Array<File>) => {
    setIsUploading(true)
    setUploadError(null)
    addListingStore.setState((s) => ({ ...s, images: acceptedFiles }))

    try {
      const uploaded = await Promise.all(acceptedFiles.map(uploadImage))
      addListingStore.setState((s) => ({
        ...s,
        uploadedImages: [...s.uploadedImages, ...uploaded],
        images: [],
      }))
    } catch (error) {
      setUploadError(
        error instanceof Error ? error.message : 'Failed to upload images',
      )
      addListingStore.setState((s) => ({ ...s, images: [] }))
    } finally {
      setIsUploading(false)
    }
  }

  const handleRemove = (key: string) => {
    addListingStore.setState((s) => ({
      ...s,
      uploadedImages: s.uploadedImages.filter((img) => img.key !== key),
    }))
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = uploadedImages.findIndex((img) => img.key === active.id)
    const newIndex = uploadedImages.findIndex((img) => img.key === over.id)
    addListingStore.setState((s) => ({
      ...s,
      uploadedImages: arrayMove(s.uploadedImages, oldIndex, newIndex),
    }))
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-y-8 py-4">
      <span>
        <h1 className="text-3xl font-bold">Show off your place</h1>
        <p className="text-muted-foreground text-lg">
          Upload at least one photo of your listing
        </p>
      </span>

      {uploadedImages.length > 0 && (
        <div className="rounded-lg border-2 border-dashed p-3">
          <DndContext
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={uploadedImages.map((img) => img.key)}
              strategy={rectSortingStrategy}
            >
              <div className="grid grid-cols-5 gap-2">
                {uploadedImages.map((img) => (
                  <SortableImage
                    key={img.key}
                    img={img}
                    onRemove={() => handleRemove(img.key)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
          <p className="text-muted-foreground mt-2 text-center text-xs">
            Drag to reorder
          </p>
        </div>
      )}

      <Dropzone
        src={images.length > 0 ? images : undefined}
        accept={{ 'image/*': ['.png', '.jpg', '.jpeg', '.webp'] }}
        maxFiles={5}
        maxSize={5 * 1024 * 1024}
        onDrop={handleDrop}
        onError={(e) => setUploadError(e.message)}
      >
        <DropzoneEmptyState />
        <DropzoneContent />
      </Dropzone>

      {isUploading && (
        <div className="text-muted-foreground flex items-center gap-2">
          <Spinner />
          <span>Uploading images...</span>
        </div>
      )}
      {uploadError && <p className="text-destructive text-sm">{uploadError}</p>}
    </div>
  )
}
