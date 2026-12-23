import { createContext, use } from 'react'
import type { useSortable } from './use-sortable'

export type SortableBindings = ReturnType<typeof useSortable>

export const SortableContext = createContext<SortableBindings | null>(null)

export function useSortableContext() {
  const context = use(SortableContext)
  if (!context) throw new Error('Sortable components must be used inside SortableRoot.')
  return context
}
