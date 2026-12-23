import {
  DEFAULT_SORTABLE_CONTAINER_ID,
  createSortableController,
  type SortableControllerOptions,
} from '@fex-design/core/sortable/create-sortable-controller'
import { startPointerSession } from '@fex-design/core/sortable/pointer'
import type {
  SortableControllerSnapshot,
  SortableId,
  SortableItems,
} from '@fex-design/core/sortable/types'

/**
 * Svelte 侧的绑定层：用 action 承担元素注册、样式写入与指针会话，
 * 组件只负责把 action 贴到节点上并渲染 core 给出的状态。
 */
export interface SortableActionOptions<
  TItems extends SortableItems,
> extends SortableControllerOptions<TItems> {
  /** core 快照通知；Svelte 组件把它写进 `$state` 驱动模板更新。 */
  onSnapshot?: ((snapshot: SortableControllerSnapshot) => void) | undefined
}

const itemStyleProperties = [
  'width',
  'height',
  'minWidth',
  'minHeight',
  'boxSizing',
  'flexShrink',
  'visibility',
  'transition',
  'transform',
  'zIndex',
] as const

type ItemStyleProperty = (typeof itemStyleProperties)[number]
type ItemStyle = Partial<Record<ItemStyleProperty, string | number | undefined>>

export function createSortableAction<TItems extends SortableItems>(
  options: SortableActionOptions<TItems>,
) {
  let currentOptions = options
  const controller = createSortableController(options)
  const unsubscribe = controller.subscribe(() =>
    currentOptions.onSnapshot?.(controller.getSnapshot()),
  )
  let stopSession: (() => void) | null = null

  function updateOptions(nextOptions: SortableActionOptions<TItems>) {
    currentOptions = nextOptions
    controller.updateOptions(nextOptions)
    currentOptions.onSnapshot?.(controller.getSnapshot())
  }

  function container(node: HTMLElement, containerId = DEFAULT_SORTABLE_CONTAINER_ID) {
    const cleanup = controller.registerContainer(containerId, node)
    node.dataset.sortableContainer = containerId

    return {
      destroy() {
        cleanup()
      },
    }
  }

  function item(node: HTMLElement, itemOptions: { id: SortableId; containerId?: string }) {
    const containerId = itemOptions.containerId ?? DEFAULT_SORTABLE_CONTAINER_ID
    const cleanup = controller.registerItem(itemOptions.id, containerId, node)
    node.dataset.sortableId = String(itemOptions.id)
    node.dataset.sortableContainerId = containerId

    const previousTouchAction = node.style.touchAction
    node.style.touchAction = 'none'
    const applied = new Set<ItemStyleProperty>()

    const applyStyle = () => {
      const style = controller.getItemStyle(itemOptions.id) as ItemStyle
      for (const property of itemStyleProperties) {
        const value = style[property]
        if (value === undefined) {
          // 只清空 action 自己写过的属性，避免覆盖用户 style。
          if (applied.has(property)) {
            node.style[property] = ''
            applied.delete(property)
          }
          continue
        }
        node.style[property] = String(value)
        applied.add(property)
      }
    }

    const unsubscribeItemStyle = controller.subscribe(applyStyle)
    let cleanupPointerSession: (() => void) | undefined
    let draggingThisItem = false

    function onPointerDown(event: PointerEvent) {
      if (!controller.startPointerDrag(toInput(event), itemOptions.id, containerId)) return

      draggingThisItem = true
      stopSession?.()
      stopSession = startPointerSession(controller)
      cleanupPointerSession = stopSession
    }

    node.addEventListener('pointerdown', onPointerDown)
    applyStyle()

    return {
      destroy() {
        // 预览重排可能先替换节点再 pointerup：此时 window 上的会话必须留着，
        // 让 controller 还能提交这次拖拽。
        if (!draggingThisItem) {
          cleanupPointerSession?.()
        }
        node.removeEventListener('pointerdown', onPointerDown)
        node.style.touchAction = previousTouchAction
        cleanup()
        unsubscribeItemStyle()
      },
    }
  }

  return {
    controller,
    updateOptions,
    container,
    item,
    getSnapshot: controller.getSnapshot,
    getPreviewItems: controller.getPreviewItems,
    getItemStyle: (id: SortableId) => controller.getItemStyle(id),
    getMotionStyle: (id: SortableId) => controller.getMotionStyle(id),
    getOverlayStyle: () => controller.getOverlayStyle(),
    getItemState(id: SortableId) {
      const snapshot = controller.getSnapshot()
      const active = snapshot.activeId === id
      return { active, dragging: active && snapshot.dragging }
    },
    registerMotionTarget: (id: SortableId, element: HTMLElement | null) =>
      controller.registerMotionTarget(id, element),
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
