import type {
  SortableControllerOptions,
  SortableControllerSnapshot,
  SortableDragCancelEvent,
  SortableDragEndEvent,
  SortableDragLocation,
  SortableDragMoveEvent,
  SortableDragOverEvent,
  SortableId,
  SortableItems,
  SortableOverlayRect,
  SortablePoint,
} from './types'

/** 拖拽会话中的被拖项信息，事件构造只需要这几项。 */
export interface SortableDragSource {
  id: SortableId
  containerId: string
  activeRect: SortableOverlayRect
  nativeEvent?: Event | undefined
}

/** 事件构造需要的上下文，由 controller 提供。 */
export interface SortableEventContext<TItems extends SortableItems> {
  getOptions: () => SortableControllerOptions<TItems>
  getSnapshot: () => SortableControllerSnapshot
  /** 当前预览顺序（已还原成调用方的数据形态）。 */
  getPreviewItems: () => TItems
  findSourceLocation: (id: SortableId) => SortableDragLocation | null
  getOverLocation: () => SortableDragLocation | null
}

/**
 * 事件派发。
 *
 * 事件构造与 controller 状态更新分离：controller 只管状态，这里只管把状态
 * 翻译成事件负载，保证五个框架看到完全一致的事件次数与顺序。
 */
export function createSortableEventEmitter<TItems extends SortableItems>(
  context: SortableEventContext<TItems>,
) {
  const { getOptions, getSnapshot, getPreviewItems, findSourceLocation, getOverLocation } = context

  function emitDragStart(active: SortableDragSource) {
    const options = getOptions()
    const location = findSourceLocation(active.id)
    if (!location) return

    options.onDragStart?.({
      active: location,
      items: options.items,
      previewItems: getPreviewItems(),
      rect: active.activeRect,
      nativeEvent: active.nativeEvent,
    })
  }

  function emitDragMove(active: SortableDragSource, delta: SortablePoint, nativeEvent?: Event) {
    const options = getOptions()
    const location = findSourceLocation(active.id)
    if (!location) return

    options.onDragMove?.({
      active: location,
      over: getOverLocation(),
      delta,
      items: options.items,
      previewItems: getPreviewItems(),
      nativeEvent,
    })
  }

  function emitDragOver(active: SortableDragSource) {
    const options = getOptions()
    const location = findSourceLocation(active.id)
    if (!location) return

    options.onDragOver?.({
      active: location,
      over: getOverLocation(),
      items: options.items,
      previewItems: getPreviewItems(),
    })
  }

  function emitDrop(
    activeLocation: SortableDragLocation,
    overLocation: SortableDragLocation,
    delta: SortablePoint,
    committedItems: TItems,
    nativeEvent?: Event,
  ) {
    getOptions().onDrop?.({
      active: activeLocation,
      over: overLocation,
      delta,
      items: getOptions().items,
      previewItems: committedItems,
      nativeEvent,
    })
  }

  function emitDragEnd(
    activeLocation: SortableDragLocation,
    overLocation: SortableDragLocation | null,
    dropped: boolean,
    committedItems: TItems,
    nativeEvent?: Event,
  ) {
    const options = getOptions()
    options.onDragEnd?.({
      active: activeLocation,
      over: overLocation,
      dropped,
      items: options.items,
      previewItems: dropped ? committedItems : options.items,
      nativeEvent,
    })
  }

  function emitDragCancel(
    activeLocation: SortableDragLocation,
    previewItems: TItems,
    reason: SortableDragCancelEvent<TItems>['reason'],
  ) {
    getOptions().onDragCancel?.({
      active: activeLocation,
      items: getOptions().items,
      previewItems,
      reason,
    })
  }

  return {
    emitDragStart,
    emitDragMove,
    emitDragOver,
    emitDrop,
    emitDragEnd,
    emitDragCancel,
  }
}
