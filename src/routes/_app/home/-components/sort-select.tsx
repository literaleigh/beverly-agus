import { ArrowDownNarrowWideIcon, ArrowUpWideNarrowIcon } from 'lucide-react'
import { usePageContext } from './context'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'

export const sortEnum = [
  'verified_status',
  'newest',
  'price',
  'rating',
] as const

export const sortDirectionEnum = ['desc', 'asc'] as const

export type SortKey = (typeof sortEnum)[number]

type SortValue = {
  value: SortKey
  label: string
}

export const sorts: Array<SortValue> = [
  { value: 'verified_status', label: 'Verified Status' },
  { value: 'newest', label: 'Newest' },
  { value: 'price', label: 'Price' },
  { value: 'rating', label: 'Rating' },
]

const sortDirectionLabels: Record<SortKey, [string, string]> = {
  verified_status: ['Ascending', 'Descending'],
  newest: ['Newest', 'Oldest'],
  price: ['High', 'Low'],
  rating: ['Highest', 'Lowest'],
}

export type Sort = (typeof sorts)[number]

export function SortSelect() {
  const { activeSort, sortDirection, setSort, setSortDirection } =
    usePageContext()

  const desc = sortDirection === 'desc'
  const IconCurrent = desc ? ArrowDownNarrowWideIcon : ArrowUpWideNarrowIcon
  const dirLabel = sortDirectionLabels[activeSort.value][desc ? 0 : 1]

  return (
    <>
      <Select
        value={activeSort.value}
        onValueChange={(value) => {
          const sort = sorts.find((s) => s.value === value)
          if (sort) setSort(sort)
        }}
      >
        <SelectTrigger className="rounded-full shadow-none">
          <SelectValue>
            <span className="text-muted-foreground">Sort by: </span>
            {activeSort.label}
          </SelectValue>
        </SelectTrigger>
        <SelectContent
          position="popper"
          align="end"
          side="bottom"
          className="min-w-40"
        >
          {sorts.map((sort) => (
            <SelectItem key={sort.value} value={sort.value}>
              {sort.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button
        variant="outline"
        className="hover:text-foreground! rounded-full shadow-none hover:bg-transparent!"
        onClick={() => setSortDirection(desc ? 'asc' : 'desc')}
      >
        <IconCurrent className="size-4" />
        {dirLabel}
      </Button>
    </>
  )
}
