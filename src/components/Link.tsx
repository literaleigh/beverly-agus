import { cn } from '@/lib/utils'
import type { LinkComponent } from '@tanstack/react-router'
import { createLink } from '@tanstack/react-router'
import { forwardRef } from 'react'

interface BasicLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  // add any custom props here
}

const BasicLinkComponent = forwardRef<HTMLAnchorElement, BasicLinkProps>(
  ({ className, ...props }, ref) => {
    return (
      <a
        ref={ref}
        {...props}
        className={cn('text-primary hover:underline', className)}
      />
    )
  },
)

const CreatedLinkComponent = createLink(BasicLinkComponent)

export const Link: LinkComponent<typeof BasicLinkComponent> = (props) => {
  return <CreatedLinkComponent preload="intent" {...props} />
}
