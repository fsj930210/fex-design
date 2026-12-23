export { SortableRoot } from './sortable'
export { SortableHandle } from './sortable-handle'
// 行区接管（#rows 模板）时调用方要自己拼区域与行：这两个指令由 UI 入口给出，示例不必回退到 Primitive。
export { SortableItem, SortableRegion } from '@fex-design/angular/primitive/sortable'
export type {
  SortableClassNames,
  SortableItemTemplateContext,
  SortableRegionConfig,
  SortableRowsTemplateContext,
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
