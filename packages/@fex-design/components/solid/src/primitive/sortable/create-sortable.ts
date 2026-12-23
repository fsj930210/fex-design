import {
  DEFAULT_SORTABLE_CONTAINER_ID,
  createSortableController,
  type SortableControllerOptions,
} from '@fex-design/core/sortable/create-sortable-controller'
import { restoreSortableItems } from '@fex-design/core/sortable/containers'
import { startPointerSession } from '@fex-design/core/sortable/pointer'
import type { SortableId, SortableItems } from '@fex-design/core/sortable/types'
import { createEffect, createMemo, createSignal, onCleanup } from 'solid-js'
import type { JSX } from 'solid-js'

export type CreateSortableOptions<TItems extends SortableItems> = SortableControllerOptions<TItems>

type ElementRefFn = (element: HTMLElement | null) => void

/**
 * 生成一个幂等的 ref 回调：元素变化时先释放上一次注册，再注册新元素。
 * 放在模块作用域，避免每次调用 createSortable 都重建函数。
 */
function createRef(register: (element: HTMLElement) => () => void): ElementRefFn {
  let cleanup: (() => void) | undefined
  return (element) => {
    cleanup?.()
    cleanup = element ? register(element) : undefined
  }
}

/**
 * Sortable 的绑定层：把 core 快照桥接到 Solid signal，并输出可直接
 * 展开到元素上的 props 与样式 getter。
 *
 * 传 getter 而不是静态对象：props 变化时由 createEffect 同步进 controller，
 * 并主动刷新本地 signal。core 的 updateOptions 只更新内部状态、不主动通知
 * （pull 型绑定在 render 时读取快照），所以 push 型绑定必须自己把新快照写回
 * 响应式状态，否则 previewItems 会停留在旧顺序。
 */
export function createSortable<TItems extends SortableItems>(
  getOptions: () => CreateSortableOptions<TItems>,
) {
  let currentOptions = getOptions()
  const controller = createSortableController(currentOptions)
  const [snapshot, setSnapshot] = createSignal(controller.getSnapshot())
  const unsubscribe = controller.subscribe(() => setSnapshot(controller.getSnapshot()))
  let stopSession: (() => void) | null = null

  onCleanup(() => {
    stopSession?.()
    unsubscribe()
  })

  // 外部受控 props 变化时同步配置并刷新 signal；拖拽期间 core 会冻结
  // updateOptions，不会打断手势。effect 只读取 getOptions 里的响应式 props，
  // 不读 snapshot，因此通知写入 signal 不会反向触发这里重跑。
  createEffect(() => {
    syncOptions()
  })

  function applyOptions() {
    currentOptions = getOptions()
    controller.updateOptions(currentOptions)
  }

  function syncOptions() {
    applyOptions()
    // updateOptions 不主动通知，push 型绑定必须把新快照写回 signal，
    // previewItems 才会按外部 items 的新顺序还原。
    setSnapshot(controller.getSnapshot())
  }

  function startDrag(event: PointerEvent, id: SortableId, containerId: string) {
    // pointerdown 期间只同步 controller 配置，不刷新 signal：Solid 的 signal
    // 写入会同步重建列表 DOM，使 startPointerDrag 拿到的 currentTarget 变成
    // 已卸载节点、activeRect 退化为 0 尺寸，几何计算与提交都会失效。
    applyOptions()
    if (!controller.startPointerDrag(toInput(event), id, containerId)) return
    stopSession?.()
    stopSession = startPointerSession(controller)
  }

  const containerProps = new Map<string, Record<string, unknown>>()
  const itemProps = new Map<string, Record<string, unknown>>()

  function getContainerProps(containerId = DEFAULT_SORTABLE_CONTAINER_ID) {
    const cached = containerProps.get(containerId)
    if (cached) return cached

    const props = {
      ref: createRef((element) => controller.registerContainer(containerId, element)),
      'data-slot': 'sortable',
      'data-sortable-container': containerId,
    }
    containerProps.set(containerId, props)
    return props
  }

  function getItemProps(id: SortableId, containerId = DEFAULT_SORTABLE_CONTAINER_ID) {
    const key = `${containerId}:${id}`
    const cached = itemProps.get(key)
    if (cached) return cached

    const props = {
      ref: createRef((element) => controller.registerItem(id, containerId, element)),
      'data-slot': 'sortable-item',
      'data-sortable-id': id,
      'data-sortable-container-id': containerId,
      onPointerDown: (event: PointerEvent) => startDrag(event, id, containerId),
    }
    itemProps.set(key, props)
    return props
  }

  function getHandleProps(id: SortableId, containerId = DEFAULT_SORTABLE_CONTAINER_ID) {
    return {
      ref: createRef((element) => controller.registerHandle(id, element)),
      'data-slot': 'sortable-handle',
      'data-sortable-handle': '',
      onPointerDown: (event: PointerEvent) => startDrag(event, id, containerId),
    }
  }

  function getItemState(id: SortableId) {
    const active = snapshot().activeId === id
    return { active, dragging: active && snapshot().dragging }
  }

  function getItemStyle(id: SortableId) {
    snapshot()
    return toStyle(controller.getItemStyle(id))
  }

  function getMotionStyle(id: SortableId) {
    snapshot()
    return toStyle(controller.getMotionStyle(id))
  }

  function getOverlayStyle() {
    snapshot()
    return toStyle(controller.getOverlayStyle())
  }

  // 顺序没变时复用上一次的引用：Solid 的 <For> 按对象身份复用节点，每次 notify 都返回新数组
  // 会让表格把所有行当新数据重建，FLIP 动画（挂在原节点上的过渡）会随之丢失。
  let previewCache: TItems | undefined
  const previewItems = createMemo(() => {
    const next = restoreSortableItems(getOptions().items, snapshot().items)
    if (previewCache !== undefined && sameSortableItems(previewCache, next)) return previewCache
    previewCache = next
    return next
  })

  return {
    snapshot,
    previewItems,
    update: syncOptions,
    getContainerProps,
    getItemProps,
    getItemState,
    getHandleProps,
    getItemStyle,
    getMotionStyle,
    getOverlayStyle,
    registerMotionTarget: (id: SortableId, element: HTMLElement | null) =>
      controller.registerMotionTarget(id, element),
    cancelDrag: () => controller.cancelPointerDrag(),
  }
}

function sameSortableItems(a: SortableItems, b: SortableItems): boolean {
  if (a === b) return true
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false
    return a.every((id, index) => id === b[index])
  }
  const keysA = Object.keys(a)
  const keysB = Object.keys(b)
  if (keysA.length !== keysB.length) return false
  return keysA.every((key) => {
    const listA = a[key]
    const listB = b[key]
    if (!listB || listA.length !== listB.length) return false
    return listA.every((id, index) => id === listB[index])
  })
}

function toStyle(style: object): JSX.CSSProperties {
  const next: Record<string, string | number> = {}

  for (const [key, value] of Object.entries(style) as Array<
    [string, string | number | undefined]
  >) {
    if (value === undefined) continue
    next[key.replace(/[A-Z]/g, (match) => `-${match.toLowerCase()}`)] = value
  }

  return next as JSX.CSSProperties
}

function toInput(event: PointerEvent) {
  return {
    button: event.button,
    clientX: event.clientX,
    clientY: event.clientY,
    currentTarget: event.currentTarget as HTMLElement,
    target: event.target,
    pointerId: event.pointerId,
    nativeEvent: event,
    preventDefault: () => event.preventDefault(),
  }
}
