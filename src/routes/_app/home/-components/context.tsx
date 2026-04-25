import { createContext, useContext, useState } from 'react'
import { sorts, sortDirectionEnum } from './sort-select'
import type { AmenityName } from './amenities-scroll-area'
import type { Sort } from './sort-select'
import type { ReactNode } from 'react'

type SortDirection = (typeof sortDirectionEnum)[number]

type PageContextType = {
  activeAmenities: Array<AmenityName>
  toggleActiveAmenities: (name: AmenityName) => void
  clearAmenities: () => void

  activeSort: Sort
  setSort: (sort: Sort) => void
  sortDirection: SortDirection
  setSortDirection: (order: SortDirection) => void
}

const PageContext = createContext<PageContextType | null>(null)

export function PageProvider({ children }: { children: ReactNode }) {
  const [activeAmenities, setActiveAmenities] = useState<Array<AmenityName>>([])
  const [activeSort, setActiveSort] = useState<Sort>(sorts[0])
  const [sortDirection, setSortDirection] = useState<SortDirection>(
    sortDirectionEnum[0],
  )

  const toggleActiveAmenities = (name: AmenityName) => {
    setActiveAmenities((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name],
    )
  }

  const clearAmenities = () => setActiveAmenities([])

  return (
    <PageContext.Provider
      value={{
        activeAmenities,
        toggleActiveAmenities,
        activeSort,
        setSort: setActiveSort,
        sortDirection,
        setSortDirection,
        clearAmenities,
      }}
    >
      {children}
    </PageContext.Provider>
  )
}

export function usePageContext() {
  const context = useContext(PageContext)

  if (!context) {
    throw new Error('usePageContext must be inside PageProvider')
  }

  return context
}
