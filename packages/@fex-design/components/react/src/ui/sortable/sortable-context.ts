import type { SortableId, SortableItems } from '@fex-design/core/sortable/types'
import { createContext, use } from 'react'
import type { ReactNode } from 'react'
import type { SortableClassNames, SortableStyles } from './types'

/** UI 私有上下文：把根级渲染配置传给内部行，不改变 Primitive 契约。 */
export interface SortableUiContextValue {
  renderItem: (id: SortableId, state: { index: number }) => ReactNode
  classNames?: SortableClassNames
  styles?: SortableStyles
}

export const SortableUiContext = createContext<SortableUiContextValue | null>(null)

export function useSortableUiContext() {
  const context = use(SortableUiContext)
  if (!context) throw new Error('Sortable rows must be rendered inside Sortable.')
  return context
}

export type { SortableItems }
