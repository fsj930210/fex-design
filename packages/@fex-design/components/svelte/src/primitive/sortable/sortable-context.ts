import type { SortableControllerSnapshot, SortableItems } from '@fex-design/core/sortable/types'
import type { createSortableAction } from './sortable-action'

export const sortableContextKey = Symbol('sortable')

export interface SortableContextValue {
  sortable: ReturnType<typeof createSortableAction<SortableItems>>
  snapshot: () => SortableControllerSnapshot
}

export function styleToString(style: object) {
  return Object.entries(style as Record<string, string | number | undefined>)
    .filter(([, value]) => value !== undefined)
    .map(
      ([key, value]) => `${key.replace(/[A-Z]/g, (match) => `-${match.toLowerCase()}`)}:${value}`,
    )
    .join(';')
}
