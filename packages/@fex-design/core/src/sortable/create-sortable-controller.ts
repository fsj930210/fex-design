import {
  DEFAULT_SORTABLE_CONTAINER_ID,
  findSortableLocation,
  isSameSortableItems,
  normalizeSortableItems,
  restoreSortableItems,
} from './containers'
import { resolveDropTarget, type ResolvedDropTarget } from './drop-target'
import { acceptDropTarget } from './drop-acceptance'
import { commitDrop, toOverLocation } from './drop-commit'
import { getDragOffset, hasPassedActivationDistance } from './drag-offset'
import { toRect } from './geometry'
import { isSortableActivationAllowed, isSortableDisabled } from './handle'
import { captureLayout, type SortableLayout } from './layout'
import { SortableMotionRegistry } from './motion'
import { createSortableEventEmitter, type SortableDragSource } from './events'
import { createSortableRegistry, getItemKey } from './registry'
import { itemStyle, motionStyle, overlayStyle } from './styles'
import { resetSortableSnapshot } from './snapshot'
import type { SortablePointerInput, SortablePointerMoveInput } from './pointer'
import type {
  SortableActivation,
  SortableAxis,
  SortableCancelReason,
  SortableControllerOptions,
  SortableControllerSnapshot,
  SortableDragLocation,
  SortableId,
  SortableItems,
  SortableMotionOptions,
  SortableOverlayRect,
  SortablePoint,
} from './types'

export { SORTABLE_OVERLAY_Z_INDEX } from './styles'
export type { SortableControllerOptions } from './types'

interface PointerDrag extends SortableDragSource {
  /**
   * 拖拽开始时冻结的布局。
   *
   * 命中判定必须只读这份快照：换位动画期间元素带着位移补偿，实时矩形会漂移
   * 上百像素，阈值跟着漂移就会在临界点来回横跳。
   */
  layout: SortableLayout
  start: SortablePoint
}

export function createSortableController<TItems extends SortableItems>(
  initialOptions: SortableControllerOptions<TItems>,
) {
  let options = initialOptions
  let sourceItems = normalizeSortableItems(options.items)
  let previewItems = sourceItems
  let snapshot: SortableControllerSnapshot = {
    activeId: null,
    activeContainerId: null,
    overId: null,
    overContainerId: null,
    dragging: false,
    items: previewItems,
    dragOffset: { x: 0, y: 0 },
    activeRect: null,
    motionVersion: 0,
  }
  let pointerDrag: PointerDrag | null = null
  /**
   * 最近一次被接受的落点。
   *
   * 预览顺序与 over 都从这里出：两套判定会各走各的，出现「顺序换了但固定区
   * 没换」这类不一致。
   */
  let accepted: ResolvedDropTarget | null = null

  const listeners = new Set<() => void>()
  const motion = new SortableMotionRegistry()
  const registry = createSortableRegistry(motion)
  const { itemElements, handleElements } = registry
  let listenersQueued = false

  const emitter = createSortableEventEmitter<TItems>({
    getOptions: () => options,
    getSnapshot: () => snapshot,
    getPreviewItems: () => restoreSortableItems(options.items, previewItems),
    findSourceLocation: (id) => findSourceLocation(id),
    getOverLocation: () => getOverLocation(),
  })

  function getSnapshot() {
    return snapshot
  }

  function subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }

  function scheduleListeners() {
    if (listenersQueued) return
    listenersQueued = true
    queueMicrotask(() => {
      listenersQueued = false
      for (const listener of listeners) listener()
    })
  }

  /** 只通知“快照变化”，不承载业务语义；pointer 驱动下才递增 motionVersion。 */
  function notify() {
    snapshot = { ...snapshot, motionVersion: snapshot.motionVersion + 1 }
    scheduleListeners()
  }

  function setSnapshot(next: Partial<SortableControllerSnapshot>) {
    snapshot = { ...snapshot, ...next }
    scheduleListeners()
  }

  /**
   * 同步外部配置。拖拽中冻结数据源快照，受控 props 回流不会改写当前手势。
   * 这里只更新 controller 内部状态、不主动通知：pull 型绑定（React 的
   * useSyncExternalStore）会在 render 时读取新快照，push 型绑定（Vue / Solid /
   * Angular）由各自的响应式 effect 在配置变化后主动刷新本地快照。
   */
  function updateOptions(next: SortableControllerOptions<TItems>) {
    options = next
    if (snapshot.dragging || pointerDrag) return

    sourceItems = normalizeSortableItems(next.items)
    previewItems = sourceItems
    snapshot = { ...snapshot, items: previewItems }
  }

  function getPreviewItems() {
    return restoreSortableItems(options.items, previewItems)
  }

  function registerItem(id: SortableId, containerId: string, element: HTMLElement) {
    return registry.registerItem(id, containerId, element)
  }

  function registerMotionTarget(id: SortableId, element: HTMLElement | null) {
    return registry.registerMotionTarget(id, element)
  }

  function registerContainer(containerId: string, element: HTMLElement) {
    return registry.registerContainer(containerId, element)
  }

  function registerHandle(id: SortableId, element: HTMLElement) {
    return registry.registerHandle(id, element)
  }

  function startPointerDrag(input: SortablePointerInput, id: SortableId, containerId: string) {
    // 同一手势只允许一个会话：handle 上的 pointerdown 会冒泡到 item，
    // 这里挡住第二次调用，避免开两条指针会话。
    if (input.button !== 0 || pointerDrag) return false
    if (isSortableDisabled(options.disabled, id)) return false
    const allowed = isSortableActivationAllowed(
      options.activation,
      input.target ?? input.currentTarget,
      handleElements.get(id) ?? [],
    )
    if (!allowed) return false

    pointerDrag = {
      id,
      containerId,
      // activeRect 必须量 item 元素本身：从 handle 起拖时 currentTarget 是把手，
      // 只有 20px 宽。占位样式（width/height）和浮层尺寸都来自这里，
      // 用把手的矩形会把原位占位压扁、浮层缩成小方块。
      activeRect: toOverlayRect(
        (itemElements.get(getItemKey(id, containerId)) ?? input.currentTarget).getBoundingClientRect(),
      ),
      // 冻结当前布局：整个拖拽过程的命中判定都基于这份快照。
      layout: captureLayout(itemElements),
      start: { x: input.clientX, y: input.clientY },
      nativeEvent: input.nativeEvent,
    }
    accepted = null

    return true
  }

  function updatePointer(input: SortablePointerMoveInput) {
    const active = pointerDrag
    if (!active) return

    const dragOffset = getDragOffset({
      axis: options.axis,
      start: active.start,
      clientX: input.clientX,
      clientY: input.clientY,
    })

    if (!snapshot.dragging) {
      if (!hasPassedActivationDistance(options.axis, dragOffset)) return

      motion.measureFirst()
      setSnapshot({
        activeId: active.id,
        activeContainerId: active.containerId,
        overId: null,
        overContainerId: null,
        dragging: true,
        activeRect: active.activeRect,
        dragOffset: { x: 0, y: 0 },
        items: previewItems,
      })
      emitter.emitDragStart(active)
    }

    input.preventDefault?.()
    const containerId =
      registry.getContainerIdAtPoint(input.clientX, input.clientY) ?? active.containerId
    const resolved = resolveDropTarget({
      layout: active.layout,
      sourceItems,
      activeId: active.id,
      activeContainerId: active.containerId,
      containerId,
      activeRect: toRect(active.activeRect),
      dragOffset,
      axis: options.axis,
      reorderMode: options.reorderMode ?? 'insert',
    })

    // canDrop 看到的是候选落点：顺序与 over 来自同一次解析。
    // 拒绝时整份落点一起回退：顺序与 over 必须始终描述同一个状态。
    const acceptance = acceptDropTarget({
      options,
      snapshot,
      resolved,
      sourceItems,
      previewItems,
    })
    accepted = acceptance.accepted
    if (acceptance.changed) {
      scheduleMotion(acceptance.items)
    }

    const overChanged =
      (accepted?.overId ?? null) !== snapshot.overId ||
      (accepted?.overContainerId ?? null) !== snapshot.overContainerId
    setSnapshot({
      overId: accepted?.overId ?? null,
      overContainerId: accepted?.overContainerId ?? null,
      dragOffset,
    })

    emitter.emitDragMove(active, dragOffset, input.nativeEvent)
    if (overChanged) emitter.emitDragOver(active)
  }

  function endPointerDrag(nativeEvent?: Event) {
    const active = pointerDrag
    if (!active) return false
    pointerDrag = null

    if (!snapshot.dragging) {
      previewItems = sourceItems
      accepted = null
      resetSnapshot()
      return false
    }

    const activeLocation = findSourceLocation(active.id)
    const commit = commitDrop({
      options,
      snapshot,
      accepted,
      sourceItems,
      previewItems,
      activeLocation,
    })
    const { overLocation, dropped, changed, committedItems } = commit
    const delta = snapshot.dragOffset

    // 提交成功后把预览顺序固化为新的数据源：notify() 先于父组件 onChange 的回流发生，
    // 若这里回滚到拖拽前的 sourceItems，依赖 snapshot.items 渲染的绑定层会先显示旧顺序，
    // 直到下一次 syncOptions 才补上，表现为「第一次拖拽不生效、第二次才生效」。
    // 取消或未改变顺序时保持回滚语义。
    if (changed) {
      sourceItems = previewItems
    }
    finishDrag()

    if (!activeLocation) return false
    if (dropped && changed) options.onChange?.(committedItems)
    if (dropped) emitter.emitDrop(activeLocation, overLocation!, delta, committedItems, nativeEvent)
    emitter.emitDragEnd(activeLocation, overLocation, dropped, committedItems, nativeEvent)
    return true
  }

  /** 结束拖拽的收尾：预览复位、快照复位、清动画、通知绑定层。 */
  function finishDrag() {
    previewItems = sourceItems
    accepted = null
    resetSnapshot()
    motion.clear()
    notify()
  }

  function cancelPointerDrag(reason: SortableCancelReason = 'programmatic') {
    const active = pointerDrag
    if (!active) return false
    pointerDrag = null

    const wasDragging = snapshot.dragging
    const activeLocation = findSourceLocation(active.id)
    finishDrag()

    if (wasDragging && activeLocation) {
      emitter.emitDragCancel(
        activeLocation,
        restoreSortableItems(options.items, sourceItems),
        reason,
      )
    }

    return wasDragging
  }

  function resetSnapshot() {
    snapshot = resetSortableSnapshot(snapshot, sourceItems)
  }

  function scheduleMotion(nextItems: Record<string, SortableId[]>) {
    // FLIP：先测量旧位置，再更新预览顺序，下一帧测量新位置并输出反向位移。
    motion.measureFirst()
    previewItems = nextItems
    setSnapshot({ items: nextItems })
    requestAnimationFrame(() => {
      motion.measureLast(options.animation, notify)
      notify()
    })
  }

  function findSourceLocation(id: SortableId): SortableDragLocation | null {
    const location = findSortableLocation(sourceItems, id)
    return location ? { id, containerId: location.containerId, index: location.index } : null
  }

  /**
   * 落点位置。
   *
   * 同容器是 over 项在已提交顺序里的下标；跨容器是目标容器里的插入下标。
   */
  function getOverLocation(): SortableDragLocation | null {
    return toOverLocation(accepted)
  }

  function getItemStyle(id: SortableId) {
    return itemStyle(id, snapshot, motion)
  }

  function getMotionStyle(id: SortableId) {
    return motionStyle(id, snapshot, motion)
  }

  /**
   * 只输出定位与交互相关的几何样式；背景、阴影、圆角等视觉由
   * components-styles 的 sortableOverlayClassName 承担，避免两处样式源。
   */
  function getOverlayStyle() {
    return overlayStyle(snapshot)
  }

  return {
    getSnapshot,
    subscribe,
    updateOptions,
    getPreviewItems,
    registerItem,
    registerContainer,
    registerHandle,
    registerMotionTarget,
    startPointerDrag,
    updatePointer,
    endPointerDrag,
    cancelPointerDrag,
    getItemStyle,
    getMotionStyle,
    getOverlayStyle,
  }
}

function toOverlayRect(rect: DOMRect): SortableOverlayRect {
  return { top: rect.top, left: rect.left, width: rect.width, height: rect.height }
}

export { DEFAULT_SORTABLE_CONTAINER_ID }
export type { SortablePointerInput, SortablePointerMoveInput }
