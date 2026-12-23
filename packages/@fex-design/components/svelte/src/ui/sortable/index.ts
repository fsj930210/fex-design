export { default as Sortable } from './sortable.svelte'
export { default as SortableHandle } from './sortable-handle.svelte'
// 行区接管（rows snippet）时调用方要自己拼区域与行：这两个部件由 UI 入口给出，示例不必回退到 Primitive。
export { SortableItem, SortableRegion } from '@fex-design/svelte/primitive/sortable'
export type {
  SortableClassNames,
  SortableItemRenderProps,
  SortableRegionConfig,
  SortableRenderItem,
  SortableRenderRows,
  SortableRowsRenderProps,
  SortableSemanticPart,
  SortableStyles,
} from './types'
export { arrayMove } from '@fex-design/core/sortable/array-move'
export { moveSortableItems, sortableIndex } from '@fex-design/core/sortable/move'
export type {
  SortableActivation,
  SortableAxis,
  SortableCancelReason,
  SortableDragCancelEvent,
  SortableDragEndEvent,
  SortableDragLocation,
  SortableDragMoveEvent,
  SortableDragOverEvent,
  SortableDragStartEvent,
  SortableDropContext,
  SortableDropEvent,
  SortableId,
  SortableItems,
  SortableLocation,
  SortableMotionOptions,
} from '@fex-design/core/sortable/types'
