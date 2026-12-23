import type { SortableItems } from '@fex-design/core/sortable/types'
import { inject, type InjectionKey } from 'vue'
import type { useSortable } from './use-sortable'

export type SortableContextValue = ReturnType<typeof useSortable<SortableItems>>

export const sortableContextKey: InjectionKey<SortableContextValue> = Symbol('sortable-context')

export function useSortableContext() {
  const context = inject(sortableContextKey)
  if (!context) throw new Error('Sortable components must be used inside SortableRoot.')
  return context
}
