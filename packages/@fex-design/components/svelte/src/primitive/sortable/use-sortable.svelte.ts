import { createAttachmentKey } from 'svelte/attachments'
import { onDestroy, untrack } from 'svelte'
import {
  DEFAULT_SORTABLE_CONTAINER_ID,
  createSortableController,
} from '@fex-design/core/sortable/create-sortable-controller'
import { startPointerSession } from '@fex-design/core/sortable/pointer'
import type {
  SortableControllerSnapshot,
  SortableId,
  SortableItems,
} from '@fex-design/core/sortable/types'
import type { SortableControllerOptions } from '@fex-design/core/sortable/types'

export type UseSortableOptions<TItems extends SortableItems> = SortableControllerOptions<TItems>

type AttachmentFn = (element: HTMLElement) => void | (() => void)

function styleToString(style: object | undefined): string {
  if (!style) return ''
  return Object.entries(style as Record<string, string | number | undefined>)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `${key.replace(/[A-Z]/g, (match) => `-${match.toLowerCase()}`)}:${value}`)
    .join(';')
}

/**
 * Sortable 的 Svelte 绑定层：桥接 core 快照到 Svelte `$state`，
 * 并把容器 / 条目 / 把手的注册与事件组织成可直接 `{...props}` 的 props 对象。
 * 元素注册走 `svelte/attachments`（`createAttachmentKey`），可直接随 spread 贴到任意元素上。
 */
export function useSortable<TItems extends SortableItems>(options: UseSortableOptions<TItems>) {
  // svelte-ignore state_referenced_locally -- 初始 options 只用于建稳定 controller，后续由 effect 同步。
  const controller = createSortableController<TItems>(untrack(() => ({ ...options })))
  let snapshot = $state.raw<SortableControllerSnapshot>(controller.getSnapshot())
  let session: (() => void) | null = null

  const unsubscribe = controller.subscribe(() => {
    snapshot = controller.getSnapshot()
  })
  $effect(() => {
    const next = { ...options }
    untrack(() => controller.updateOptions(next))
  })
  onDestroy(() => {
    session?.()
    unsubscribe()
  })

  const containerKey = createAttachmentKey()
  const itemKey = createAttachmentKey()
  const handleKey = createAttachmentKey()
  const containerAttachments = new Map<string, AttachmentFn>()
  const itemAttachments = new Map<string, AttachmentFn>()
  const handleAttachments = new Map<string, AttachmentFn>()

  function containerAttachment(containerId: string): AttachmentFn {
    let cached = containerAttachments.get(containerId)
    if (!cached) {
      cached = (element: HTMLElement) => controller.registerContainer(containerId, element)
      containerAttachments.set(containerId, cached)
    }
    return cached
  }
  function itemAttachment(id: SortableId, containerId: string): AttachmentFn {
    const key = `${containerId}\u0000${String(id)}`
    let cached = itemAttachments.get(key)
    if (!cached) {
      cached = (element: HTMLElement) => controller.registerItem(id, containerId, element)
      itemAttachments.set(key, cached)
    }
    return cached
  }
  function handleAttachment(id: SortableId, containerId: string): AttachmentFn {
    const key = `${containerId}\u0000${String(id)}`
    let cached = handleAttachments.get(key)
    if (!cached) {
      cached = (element: HTMLElement) => controller.registerHandle(id, element)
      handleAttachments.set(key, cached)
    }
    return cached
  }

  function startDrag(event: PointerEvent, id: SortableId, containerId: string) {
    const target = event.currentTarget as HTMLElement
    if (
      !controller.startPointerDrag(
        {
          button: event.button,
          clientX: event.clientX,
          clientY: event.clientY,
          currentTarget: target,
          target: event.target,
          pointerId: event.pointerId,
          nativeEvent: event,
          preventDefault: () => event.preventDefault(),
        },
        id,
        containerId,
      )
    ) {
      return
    }
    session?.()
    session = startPointerSession(controller)
  }

  function getContainerProps(containerId: string = DEFAULT_SORTABLE_CONTAINER_ID) {
    return {
      [containerKey]: containerAttachment(containerId),
      'data-slot': 'sortable' as const,
      'data-sortable-container': containerId,
    }
  }

  function getItemProps(id: SortableId, containerId: string = DEFAULT_SORTABLE_CONTAINER_ID) {
    void snapshot
    return {
      [itemKey]: itemAttachment(id, containerId),
      'data-slot': 'sortable-item' as const,
      'data-sortable-id': id,
      'data-sortable-container-id': containerId,
      onpointerdown: (event: PointerEvent) => startDrag(event, id, containerId),
      style: styleToString(controller.getItemStyle(id)),
    }
  }

  function getHandleProps(id: SortableId, containerId: string = DEFAULT_SORTABLE_CONTAINER_ID) {
    return {
      [handleKey]: handleAttachment(id, containerId),
      'data-slot': 'sortable-handle' as const,
      'data-sortable-handle': '',
      onpointerdown: (event: PointerEvent) => startDrag(event, id, containerId),
    }
  }

  function getItemState(id: SortableId) {
    const active = snapshot.activeId === id
    return { active, dragging: active && snapshot.dragging }
  }

  function getItemStyle(id: SortableId): string {
    void snapshot.motionVersion
    return styleToString(controller.getItemStyle(id))
  }
  function getMotionStyle(id: SortableId): string {
    void snapshot.motionVersion
    return styleToString(controller.getMotionStyle(id))
  }
  function getOverlayStyle(): string {
    void snapshot.motionVersion
    return styleToString(controller.getOverlayStyle())
  }

  return {
    get activeId() {
      return snapshot.activeId
    },
    get activeContainerId() {
      return snapshot.activeContainerId
    },
    get overId() {
      return snapshot.overId
    },
    get overContainerId() {
      return snapshot.overContainerId
    },
    get dragging() {
      return snapshot.dragging
    },
    get items() {
      return snapshot.items
    },
    get dragOffset() {
      return snapshot.dragOffset
    },
    get activeRect() {
      return snapshot.activeRect
    },
    get motionVersion() {
      return snapshot.motionVersion
    },
    get previewItems() {
      void snapshot
      return controller.getPreviewItems()
    },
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
