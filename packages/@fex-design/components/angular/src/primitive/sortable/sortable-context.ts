import {
  DEFAULT_SORTABLE_CONTAINER_ID,
  createSortableController,
  type SortableControllerOptions,
} from '@fex-design/core/sortable/create-sortable-controller'
import { restoreSortableItems } from '@fex-design/core/sortable/containers'
import { startPointerSession } from '@fex-design/core/sortable/pointer'
import type {
  SortableControllerSnapshot,
  SortableId,
  SortableItems,
} from '@fex-design/core/sortable/types'
import { ApplicationRef, InjectionToken, computed, effect, inject, signal, type Signal } from '@angular/core'

type StyleMap = Record<string, string | number | undefined>

export interface SortableItemState {
  active: boolean
  dragging: boolean
}

/**
 * SortableRoot 的绑定层：把 core 快照桥接到 signal，并把元素注册、指针会话、
 * 样式读取整理成语义明确的方法。根组件与所有子指令共用同一个实例。
 */
export interface SortableContextValue<TItems extends SortableItems = SortableItems> {
  containerId: Signal<string>
  snapshot: Signal<SortableControllerSnapshot>
  previewItems: Signal<TItems>
  syncOptions: () => void
  startDrag: (event: PointerEvent, id: SortableId, containerId?: string) => void
  registerContainer: (containerId: string, element: HTMLElement) => () => void
  registerItem: (id: SortableId, containerId: string, element: HTMLElement) => () => void
  registerHandle: (id: SortableId, element: HTMLElement) => () => void
  registerMotionTarget: (id: SortableId, element: HTMLElement | null) => (() => void) | undefined
  getItemStyle: (id: SortableId) => StyleMap
  getItemState: (id: SortableId) => SortableItemState
  getOverlayStyle: () => StyleMap
  cancelDrag: () => void
}

export interface SortableBinding<
  TItems extends SortableItems,
> extends SortableContextValue<TItems> {
  destroy: () => void
}

export type UseSortableOptions<TItems extends SortableItems> = SortableControllerOptions<TItems>

export const SORTABLE_CONTEXT = new InjectionToken<SortableContextValue>('SORTABLE_CONTEXT')

export function useSortable<TItems extends SortableItems>(
  getOptions: () => SortableControllerOptions<TItems>,
  containerId: Signal<string>,
): SortableBinding<TItems> {
  // required input 在构造阶段还没值，先用空数据建 controller，ngOnInit 时同步真实数据。
  const controller = createSortableController<TItems>({ items: [] as unknown as TItems })
  const appRef = inject(ApplicationRef)
  const snapshot = signal(controller.getSnapshot())
  // core 在状态变更后下一帧就测量 FLIP 新位置；Angular 默认把变更检测异步排到后面，
  // 不在这里同步刷新视图的话，measureLast 读到的还是重排前的 DOM，FLIP 测不到位移。
  const unsubscribe = controller.subscribe(() => {
    snapshot.set(controller.getSnapshot())
    appRef.tick()
  })
  let stopSession: (() => void) | null = null

  // Signal inputs 是外部框架边界：effect 只把最新配置同步进 controller，
  // 并主动刷新本地 signal。core 的 updateOptions 只更新内部状态、不主动通知
  // （pull 型绑定在 render 时读取快照），push 型绑定必须自己写回快照，否则
  // previewItems 会停留在旧顺序。effect 不读 snapshot，通知写入不会触发重跑。
  effect(() => syncOptions())

  function syncOptions() {
    controller.updateOptions(getOptions())
    snapshot.set(controller.getSnapshot())
  }

  function startDrag(event: PointerEvent, id: SortableId, targetContainerId = containerId()) {
    syncOptions()
    if (!controller.startPointerDrag(toInput(event), id, targetContainerId)) return
    stopSession?.()
    stopSession = startPointerSession(controller)
  }

  return {
    containerId,
    snapshot: snapshot.asReadonly(),
    previewItems: computed(() => restoreSortableItems(getOptions().items, snapshot().items)),
    syncOptions,
    startDrag,
    registerContainer: (id, element) => controller.registerContainer(id, element),
    registerItem: (id, container, element) => controller.registerItem(id, container, element),
    registerHandle: (id, element) => controller.registerHandle(id, element),
    registerMotionTarget: (id, element) => controller.registerMotionTarget(id, element),
    getItemStyle: (id) => {
      snapshot()
      return controller.getItemStyle(id) as StyleMap
    },
    getItemState: (id) => {
      const current = snapshot()
      const active = current.activeId === id
      return { active, dragging: active && current.dragging }
    },
    getOverlayStyle: () => {
      snapshot()
      return controller.getOverlayStyle() as StyleMap
    },
    cancelDrag: () => controller.cancelPointerDrag(),
    destroy() {
      stopSession?.()
      unsubscribe()
    },
  }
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

export { DEFAULT_SORTABLE_CONTAINER_ID }
