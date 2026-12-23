export type SortableId = string

export type SortableAxis = 'x' | 'y'

/**
 * 拖拽落点的顺序语义。
 * - `insert`：active 从原位取出、插入到 over 位置，其余项顺移（默认，ag-grid 语义）。
 * - `swap`：active 与 over 直接交换位置和索引，其余项不动。
 */
export type SortableReorderMode = 'insert' | 'swap'

/**
 * 允许触发拖拽的区域。
 * - `item`：item 自身区域内的任何位置（含其内部 handle）；
 * - `handle`：只有注册到该 item 的 handle 内部。
 *
 * 数组是「允许集合」而不是优先级列表：配置 `['item']` 时 handle 也可拖，
 * 因为 handle 是 item 的后代；`['handle']` 才是「只有 handle 能拖」。
 */
export type SortableActivation = 'item' | 'handle'

export type SortableItems = SortableId[] | Record<string, SortableId[]>

export type SortableCancelReason = 'escape' | 'pointercancel' | 'programmatic'

export interface SortableLocation {
  containerId: string
  index: number
}

/**
 * 拖拽中某一端（active/over）的位置。
 * `index` 按**数据源顺序**计算：同容器时是 over 项当前索引，跨容器时是 active
 * 在目标数据源中的插入索引。因此 `arrayMove(items, active.index, over.index)` 与
 * `moveSortableItems(items, active, over)` 可以直接得到拖拽后的顺序；预览顺序在
 * 事件的 `previewItems` 中。
 */
export interface SortableDragLocation extends SortableLocation {
  id: SortableId
}

export interface SortableSnapshot {
  activeId: SortableId | null
  activeContainerId: string | null
  overId: SortableId | null
  overContainerId: string | null
  dragging: boolean
  items: Record<string, SortableId[]>
}

export interface SortableMotionStyle {
  transform?: string
  transition?: string
  zIndex?: string
}

export interface SortableMotionOptions {
  duration?: number
  easing?: string
}

export interface RectLike {
  left: number
  top: number
  width: number
  height: number
}

export interface SortablePoint {
  x: number
  y: number
}

export interface SortableOverlayRect extends RectLike {}

export interface SortableControllerSnapshot extends SortableSnapshot {
  dragOffset: SortablePoint
  activeRect: SortableOverlayRect | null
  motionVersion: number
}

export interface SortableDropContext<TItems extends SortableItems> {
  snapshot: SortableControllerSnapshot
  items: TItems
}

interface SortableDragEventBase<TItems extends SortableItems> {
  /** 调用方传入的 items（数据源），不包含本次拖拽的预览顺序。 */
  items: TItems
  /** 拖拽过程中的预览顺序；未发生移动时与 items 相同。 */
  previewItems: TItems
  nativeEvent?: Event | undefined
}

export interface SortableDragStartEvent<
  TItems extends SortableItems,
> extends SortableDragEventBase<TItems> {
  active: SortableDragLocation
  rect: SortableOverlayRect
}

export interface SortableDragMoveEvent<
  TItems extends SortableItems,
> extends SortableDragEventBase<TItems> {
  active: SortableDragLocation
  over: SortableDragLocation | null
  delta: SortablePoint
}

export interface SortableDragOverEvent<
  TItems extends SortableItems,
> extends SortableDragEventBase<TItems> {
  active: SortableDragLocation
  over: SortableDragLocation | null
}

export interface SortableDropEvent<
  TItems extends SortableItems,
> extends SortableDragEventBase<TItems> {
  active: SortableDragLocation
  /** 有效放置时一定存在。 */
  over: SortableDragLocation
  delta: SortablePoint
}

export interface SortableDragEndEvent<
  TItems extends SortableItems,
> extends SortableDragEventBase<TItems> {
  active: SortableDragLocation
  over: SortableDragLocation | null
  /** false 表示没有有效目标，或被 canDrop 拒绝。 */
  dropped: boolean
}

export interface SortableDragCancelEvent<
  TItems extends SortableItems,
> extends SortableDragEventBase<TItems> {
  active: SortableDragLocation
  reason: SortableCancelReason
}

export interface SortableControllerOptions<TItems extends SortableItems> {
  items: TItems
  axis?: SortableAxis | undefined
  /**
   * 落点顺序语义：`insert`（默认）把 active 插入到 over 位置，其余顺移；
   * `swap` 让 active 与 over 互换位置，其余不动。
   */
  reorderMode?: SortableReorderMode | undefined
  activation?: SortableActivation[] | undefined
  disabled?: boolean | SortableId[] | undefined
  animation?: SortableMotionOptions | undefined
  onChange?: ((items: TItems) => void) | undefined
  canDrop?: ((context: SortableDropContext<TItems>) => boolean) | undefined
  onDragStart?: ((event: SortableDragStartEvent<TItems>) => void) | undefined
  onDragMove?: ((event: SortableDragMoveEvent<TItems>) => void) | undefined
  onDragOver?: ((event: SortableDragOverEvent<TItems>) => void) | undefined
  onDrop?: ((event: SortableDropEvent<TItems>) => void) | undefined
  onDragEnd?: ((event: SortableDragEndEvent<TItems>) => void) | undefined
  onDragCancel?: ((event: SortableDragCancelEvent<TItems>) => void) | undefined
}
