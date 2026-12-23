import type { ComputedRef, InjectionKey } from 'vue'
import type { SortableClassNames, SortableStyles } from './types'

/** UI 私有上下文：把根级部件样式传给 SortableHandle，不改变 Primitive 契约。 */
export interface SortableUiContextValue {
  classNames: ComputedRef<SortableClassNames | undefined>
  styles: ComputedRef<SortableStyles | undefined>
}

export const sortableUiContextKey: InjectionKey<SortableUiContextValue> =
  Symbol('SortableUiContext')
