import { useEffect, useRef, useState } from 'react'
import { ChevronsDownUpIcon, ChevronsUpDownIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function DescriptionSection({ description }: { description: string }) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [isOverflowing, setIsOverflowing] = useState(false)
  const descRef = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    const el = descRef.current
    if (el) {
      setIsOverflowing(el.scrollHeight > el.clientHeight)
    }
  }, [description])

  return (
    <div className="flex flex-col gap-y-2">
      <h3 className="text-lg font-semibold">About this space</h3>
      <p
        id="listing-description"
        ref={descRef}
        className={cn(
          'line-clamp-5 overflow-hidden px-4 leading-relaxed',
          isExpanded && 'line-clamp-0',
          isOverflowing && !isExpanded && 'mask-b-from-20% mask-b-to-100%',
        )}
      >
        {description}
      </p>
      {isOverflowing && (
        <Button
          onClick={() => setIsExpanded((prev) => !prev)}
          variant="outline"
          className="self-center rounded-full"
          aria-expanded={isExpanded}
          aria-controls="listing-description"
        >
          {isExpanded ? (
            <>
              See less
              <ChevronsDownUpIcon aria-hidden="true" />
            </>
          ) : (
            <>
              See more
              <ChevronsUpDownIcon aria-hidden="true" />
            </>
          )}
        </Button>
      )}
    </div>
  )
}
