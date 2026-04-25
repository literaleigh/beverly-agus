import type { ClassValue } from 'clsx'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { differenceInYears, format, formatDistanceToNowStrict } from 'date-fns'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return ''
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return parts
    .slice(0, 2)
    .map((p) => p.charAt(0))
    .join('')
    .toUpperCase()
}

export function prettyDate(date: Date) {
  const now = new Date()
  const d = new Date(date)
  if (differenceInYears(now, d) >= 1) {
    return format(d, 'MMM dd, yyyy')
  }
  return formatDistanceToNowStrict(d, { addSuffix: true })
}
