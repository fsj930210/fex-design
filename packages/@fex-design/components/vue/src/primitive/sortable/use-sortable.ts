import {
  DEFAULT_SORTABLE_CONTAINER_ID,
  createSortableController,
  type SortableControllerOptions,
} from '@fex-design/core/sortable/create-sortable-controller'
import { restoreSortableItems } from '@fex-design/core/sortable/containers'
import { startPointerSession } from '@fex-design/core/sortable/pointer'
import type { SortableId, SortableItems } from '@fex-design/core/sortable/types'
import { computed, onBeforeUnmount, shallowRef, watchEffect } from 'vue'

export type UseSortableOptions<TItems extends SortableItems> = SortableControllerOptions<TItems>

type ElementRefFn = (element: unknown) => void

/**
 * 生成一个幂等的模板 ref 回调：元素变化时先释放上一次注册，再注册新元素。
 * 放在模块作用域，避免每次调用 useSortable 都重建函数。
 */
function createRef(register: (element: HTMLElement) => () => void): ElementRefFn {
  let cleanup: (() => void) | undefined
  return (element) => {
    cleanup?.()
    cleanup = element instanceof HTMLElement ? register(element) : undefined
  }
}

/**
 * Sortable 的绑定层：桥接 core 快照到 Vue，并输出可直接 `v-bind` 的
 * props（ref / data 属性 / pointerdown）与样式 getter。
 *
 * 传入 getter 而不是静态对象：props 变化时由 watchEffect 同步进 controller，
 * 并主动刷新本地浅快照。core 的 updateOptions 只更新内部状态、不主动通知
 * （pull 型绑定在 render 时读取快照），所以 push 型绑定必须自己把新快照写回
 * 响应式状态，否则 previewItems 会停留在旧顺序。
 */
export function useSortable<TItems extends SortableItems>(
  getOptions: () => UseSortableOptions<TItems>,
) {
  let currentOptions = getOptions()
  const controller = createSortableController(currentOptions)
  const snapshot = shallowRef(controller.getSnapshot())
  const unsubscribe = controller.subscribe(() => {
    snapshot.value = controller.getSnapshot()
  })
  let stopSession: (() => void) | null = null

  // 外部受控 props 变化时把最新配置同步进 controller。React 在 render 阶段
  // 同步、Svelte 由 action.update + onSnapshot 同步，Vue 用 watchEffect 显式
  // 建立响应式依赖；拖拽期间 core 会冻结 updateOptions，不会打断手势。
  const stopOptionsSync = watchEffect(() => {
    syncOptions()
  })

  onBeforeUnmount(() => {
    stopOptionsSync()
    stopSession?.()
    unsubscribe()
  })

  function syncOptions() {
    currentOptions = getOptions()
    controller.updateOptions(currentOptions)
    // updateOptions 不主动通知，push 型绑定必须在这里把新快照写回 shallowRef，
    // previewItems 才会按外部 items 的新顺序还原。
    snapshot.value = controller.getSnapshot()
  }

  function startDrag(event: PointerEvent, id: SortableId, containerId: string) {
    syncOptions()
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
      onPointerdown: (event: PointerEvent) => startDrag(event, id, containerId),
    }
    itemProps.set(key, props)
    return props
  }

  function getHandleProps(id: SortableId, containerId = DEFAULT_SORTABLE_CONTAINER_ID) {
    return {
      ref: createRef((element) => controller.registerHandle(id, element)),
      'data-slot': 'sortable-handle',
      'data-sortable-handle': '',
      onPointerdown: (event: PointerEvent) => startDrag(event, id, containerId),
    }
  }

  function getItemState(id: SortableId) {
    const active = snapshot.value.activeId === id
    return { active, dragging: active && snapshot.value.dragging }
  }

  function getItemStyle(id: SortableId) {
    void snapshot.value
    return controller.getItemStyle(id)
  }

  function getMotionStyle(id: SortableId) {
    void snapshot.value
    return controller.getMotionStyle(id)
  }

  function getOverlayStyle() {
    void snapshot.value
    return controller.getOverlayStyle()
  }

  return {
    snapshot,
    previewItems: computed(() => restoreSortableItems(getOptions().items, snapshot.value.items)),
    activeId: computed(() => snapshot.value.activeId),
    overId: computed(() => snapshot.value.overId),
    dragging: computed(() => snapshot.value.dragging),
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
