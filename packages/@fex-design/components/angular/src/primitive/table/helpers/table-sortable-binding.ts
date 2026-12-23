import { computed, DestroyRef, inject, signal, type Signal } from '@angular/core'
import {
  DEFAULT_SORTABLE_CONTAINER_ID,
  useSortable,
  type SortableContextValue,
} from '@fex-design/angular/primitive/sortable'
import type {
  SortableControllerOptions,
  SortableId,
  SortableItems,
} from '@fex-design/core/sortable/types'

/** 组合式拖拽绑定：满足 Sortable 指令上下文，并额外暴露响应式 items / activeId / dragging。 */
export interface TableDndBinding<TItems extends SortableItems = string[]>
  extends SortableContextValue<TItems> {
  items: Signal<TItems>
  activeId: Signal<SortableId | null>
  dragging: Signal<boolean>
}

/**
 * 在组件注入上下文里创建表级拖拽绑定。组件把返回值的 SortableContextValue 成员委托出去
 * （或直接实现接口），并在 providers 里用 `useExisting` 提供 SORTABLE_CONTEXT。
 */
export function createTableDndBinding<TItems extends SortableItems>(
  read: () => { items: TItems; controllerOptions: SortableControllerOptions<TItems> },
): TableDndBinding<TItems> {
  const destroyRef = inject(DestroyRef)
  const containerId = signal(DEFAULT_SORTABLE_CONTAINER_ID)
  const binding = useSortable<TItems>(() => read().controllerOptions, containerId)
  destroyRef.onDestroy(() => binding.destroy())
  return {
    ...binding,
    items: computed(() => read().items),
    activeId: computed(() => binding.snapshot().activeId),
    dragging: computed(() => binding.snapshot().dragging),
  }
}
