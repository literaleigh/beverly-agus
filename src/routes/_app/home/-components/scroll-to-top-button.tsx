import { useEffect, useState } from 'react'
import { ChevronUpIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function ScrollToTopButton() {
  const [scrollY, setScrollY] = useState(0)

  useEffect(() => {
    const handler = () => setScrollY(window.scrollY)
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [])

  const isHidden = scrollY < 300

  return (
    <Button
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className={cn(
        'bg-primary! ring-primary/50 fixed right-6 bottom-4 size-12 rounded-full hover:ring-3',
        isHidden && 'bottom-0 translate-y-full',
      )}
      size="icon"
    >
      <ChevronUpIcon className="size-6" />
    </Button>
  )
}
