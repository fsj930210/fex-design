import {
  DEFAULT_SORTABLE_CONTAINER_ID,
  createSortableController,
  type SortableControllerOptions,
} from '@fex-design/core/sortable/create-sortable-controller'
import { restoreSortableItems } from '@fex-design/core/sortable/containers'
import { startPointerSession } from '@fex-design/core/sortable/pointer'
import type { SortableId, SortableItems } from '@fex-design/core/sortable/types'
import { useLazyRef } from '@fex-design/react/hooks/use-lazy-ref'
import { useMemoizedFn } from '@fex-design/react/hooks/use-memoized-fn'
import useUnmount from '@fex-design/react/hooks/use-unmount'
import { shallowEqualObject } from '@fex-design/utils'
import { useRef, useSyncExternalStore } from 'react'
import type { CSSProperties, HTMLAttributes, PointerEvent, RefCallback } from 'react'

type DataAttributes = {
  [key: `data-${string}`]: string | undefined
}

export type UseSortableOptions<TItems extends SortableItems> = SortableControllerOptions<TItems>

/**
 * Sortable 的绑定层：桥接 core 快照到 React，并把 ref / data 属性 / 事件
 * 组织成可直接贴到任意元素上的 props。内置部件与自定义 DOM 消费同一份能力。
 */
export function useSortable<TItems extends SortableItems>(options: UseSortableOptions<TItems>) {
  const controller = useLazyRef(() => createSortableController(options)).current
  const latestOptionsRef = useRef(options)
  const sessionRef = useRef<(() => void) | null>(null)
  // ref 回调必须跨渲染保持同一身份，否则每次渲染都会反注册/重注册元素。
  const elementRefs = useRef(new Map<string, RefCallback<HTMLElement>>()).current

  if (!shallowEqualObject(latestOptionsRef.current, options)) {
    latestOptionsRef.current = options
    controller.updateOptions(options)
  }

  const snapshot = useSyncExternalStore(
    controller.subscribe,
    controller.getSnapshot,
    controller.getSnapshot,
  )

  useUnmount(() => sessionRef.current?.())

  const startDrag = useMemoizedFn(
    (event: PointerEvent<HTMLElement>, id: SortableId, containerId: string) => {
      if (!controller.startPointerDrag(toInput(event), id, containerId)) return
      sessionRef.current?.()
      sessionRef.current = startPointerSession(controller)
    },
  )

  const getElementRef = useMemoizedFn(
    (key: string, register: (element: HTMLElement) => () => void): RefCallback<HTMLElement> => {
      const cached = elementRefs.get(key)
      if (cached) return cached

      let cleanup: (() => void) | undefined
      const elementRef: RefCallback<HTMLElement> = (element) => {
        cleanup?.()
        cleanup = element ? register(element) : undefined
      }
      elementRefs.set(key, elementRef)
      return elementRef
    },
  )

  const getContainerProps = useMemoizedFn(
    (
      containerId = DEFAULT_SORTABLE_CONTAINER_ID,
    ): HTMLAttributes<HTMLElement> & DataAttributes & { ref: RefCallback<HTMLElement> } => {
      return {
        ref: getElementRef(`c:${containerId}`, (element) =>
          controller.registerContainer(containerId, element),
        ),
        'data-slot': 'sortable',
        'data-sortable-container': containerId,
      }
    },
  )

  const getItemProps = useMemoizedFn(
    (
      id: SortableId,
      containerId = DEFAULT_SORTABLE_CONTAINER_ID,
    ): HTMLAttributes<HTMLElement> &
      DataAttributes & { ref: RefCallback<HTMLElement>; style: CSSProperties } => {
      return {
        ref: getElementRef(`i:${containerId}:${id}`, (element) =>
          controller.registerItem(id, containerId, element),
        ),
        'data-slot': 'sortable-item',
        'data-sortable-id': id,
        'data-sortable-container-id': containerId,
        onPointerDown: (event) => startDrag(event, id, containerId),
        style: controller.getItemStyle(id) as CSSProperties,
      }
    },
  )

  const getItemState = useMemoizedFn((id: SortableId) => {
    const active = snapshot.activeId === id
    return { active, dragging: active && snapshot.dragging }
  })

  const getHandleProps = useMemoizedFn(
    (
      id: SortableId,
      containerId = DEFAULT_SORTABLE_CONTAINER_ID,
    ): HTMLAttributes<HTMLElement> & DataAttributes & { ref: RefCallback<HTMLElement> } => {
      return {
        ref: getElementRef(`h:${containerId}:${id}`, (element) =>
          controller.registerHandle(id, element),
        ),
        'data-slot': 'sortable-handle',
        'data-sortable-handle': '',
        onPointerDown: (event) => startDrag(event, id, containerId),
      }
    },
  )

  const getItemStyle = useMemoizedFn((id: SortableId): CSSProperties => {
    void snapshot.motionVersion
    return controller.getItemStyle(id) as CSSProperties
  })

  const getMotionStyle = useMemoizedFn((id: SortableId): CSSProperties => {
    void snapshot.motionVersion
    return controller.getMotionStyle(id) as CSSProperties
  })

  const getOverlayStyle = useMemoizedFn((): CSSProperties => {
    void snapshot.motionVersion
    return controller.getOverlayStyle() as CSSProperties
  })

  const registerMotionTarget = useMemoizedFn((id: SortableId, element: HTMLElement | null) =>
    controller.registerMotionTarget(id, element),
  )

  const cancelDrag = useMemoizedFn(() => controller.cancelPointerDrag())

  return {
    ...snapshot,
    previewItems: restoreSortableItems(options.items, snapshot.items),
    getContainerProps,
    getItemProps,
    getItemState,
    getHandleProps,
    getItemStyle,
    getMotionStyle,
    getOverlayStyle,
    registerMotionTarget,
    cancelDrag,
  }
}

function toInput(event: PointerEvent<HTMLElement>) {
  return {
    button: event.button,
    clientX: event.clientX,
    clientY: event.clientY,
    currentTarget: event.currentTarget,
    target: event.target,
    pointerId: event.pointerId,
    nativeEvent: event.nativeEvent,
    preventDefault: () => event.preventDefault(),
  }
}
