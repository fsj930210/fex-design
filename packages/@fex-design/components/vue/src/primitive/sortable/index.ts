export { default as SortableRoot } from './sortable-root.vue'
export { default as SortableItem } from './sortable-item.vue'
export { default as SortableHandle } from './sortable-handle.vue'
export { default as SortableOverlay } from './sortable-overlay.vue'
export { default as SortableRegion } from './sortable-region.vue'
export { useSortable, type UseSortableOptions } from './use-sortable'
export { DEFAULT_SORTABLE_CONTAINER_ID } from '@fex-design/core/sortable/create-sortable-controller'
export { arrayMove } from '@fex-design/core/sortable/array-move'
export { moveSortableItems, sortableIndex } from '@fex-design/core/sortable/move'
export type {
  SortableActivation,
  SortableAxis,
  SortableCancelReason,
  SortableControllerSnapshot,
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
