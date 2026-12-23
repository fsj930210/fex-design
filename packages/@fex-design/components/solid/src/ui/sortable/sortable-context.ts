import type { SortableId } from '@fex-design/core/sortable/types'
import { createContext, useContext } from 'solid-js'
import type { JSX } from 'solid-js'
import type { SortableClassNames, SortableStyles } from './types'

/** UI 私有上下文：把根级渲染配置传给内部行与把手，不改变 Primitive 契约。 */
export interface SortableUiContextValue {
  renderItem: (id: SortableId, state: { index: number }) => JSX.Element
  classNames?: SortableClassNames | undefined
  styles?: SortableStyles | undefined
}

export const SortableUiContext = createContext<SortableUiContextValue>()

export function useSortableUiContext() {
  const context = useContext(SortableUiContext)
  if (!context) throw new Error('Sortable parts must be rendered inside Sortable.')
  return context
}
