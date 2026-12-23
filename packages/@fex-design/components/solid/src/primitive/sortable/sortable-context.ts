import type { SortableItems } from '@fex-design/core/sortable/types'
import { createContext, useContext } from 'solid-js'
import type { createSortable } from './create-sortable'

export type SortableContextValue = ReturnType<typeof createSortable<SortableItems>>

export const SortableContext = createContext<SortableContextValue>()

export function useSortableContext() {
  const context = useContext(SortableContext)
  if (!context) throw new Error('Sortable components must be used inside SortableRoot.')
  return context
}
