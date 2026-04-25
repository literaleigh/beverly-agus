import { Icon } from 'lucide-react'
import { shower } from '@lucide/lab'
import { forwardRef } from 'react'
import type { LucideProps } from 'lucide-react'

export const Shower2Icon = forwardRef<SVGSVGElement, LucideProps>(
  (props, ref) => <Icon ref={ref} iconNode={shower} {...props} />,
)
