import type { SortableClassNames, SortableRenderItem, SortableStyles } from './types'

/** UI 私有上下文：把根级渲染配置传给内部行，不改变 Primitive 契约。 */
export interface SortableUiContextValue {
  /** 缺省直接渲染 id 文本。 */
  readonly renderItem?: SortableRenderItem
  readonly classNames?: SortableClassNames
  readonly styles?: SortableStyles
}

export const sortableUiContextKey = Symbol('SortableUiContext')
