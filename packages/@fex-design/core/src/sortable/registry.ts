import { getSettledRect } from './element-rect'
import { isPointInside, toRect } from './geometry'
import type { SortableMotionRegistry } from './motion'
import type { SortableId } from './types'

/**
 * 拖拽期间登记的元素。
 *
 * 命中判定要拿到每个元素的真实矩形，FLIP 动画要拿到它们的前后位置，
 * 把手判定要知道哪些元素是把手 —— 三件事共用同一份登记表。
 */
export interface SortableRegistry {
  itemElements: Map<string, HTMLElement>
  containerElements: Map<string, HTMLElement>
  handleElements: Map<SortableId, Set<HTMLElement>>
  registerItem: (id: SortableId, containerId: string, element: HTMLElement) => () => void
  registerMotionTarget: (id: SortableId, element: HTMLElement | null) => (() => void) | undefined
  registerContainer: (containerId: string, element: HTMLElement) => () => void
  registerHandle: (id: SortableId, element: HTMLElement) => () => void
  /** 指针落在哪个容器上：命中所有包含该点的容器里面积最小的那个。 */
  getContainerIdAtPoint: (clientX: number, clientY: number) => string | null
}

export function createSortableRegistry(motion: SortableMotionRegistry): SortableRegistry {
  const itemElements = new Map<string, HTMLElement>()
  const containerElements = new Map<string, HTMLElement>()
  const handleElements = new Map<SortableId, Set<HTMLElement>>()

  function registerItem(id: SortableId, containerId: string, element: HTMLElement) {
    itemElements.set(getItemKey(id, containerId), element)
    const cleanupMotion = motion.register(id, {
      element,
      getRect: () => getSettledRect(element),
    })

    return () => {
      itemElements.delete(getItemKey(id, containerId))
      cleanupMotion()
    }
  }

  function registerMotionTarget(id: SortableId, element: HTMLElement | null) {
    if (!element) return undefined
    return motion.register(id, { element, getRect: () => getSettledRect(element) })
  }

  function registerContainer(containerId: string, element: HTMLElement) {
    containerElements.set(containerId, element)
    return () => containerElements.delete(containerId)
  }

  function registerHandle(id: SortableId, element: HTMLElement) {
    const handles = handleElements.get(id) ?? new Set<HTMLElement>()
    handles.add(element)
    handleElements.set(id, handles)

    return () => {
      handles.delete(element)
      if (handles.size === 0) handleElements.delete(id)
    }
  }

  function getContainerIdAtPoint(clientX: number, clientY: number) {
    let matchedId: string | null = null
    let matchedArea = Number.POSITIVE_INFINITY

    for (const [containerId, element] of containerElements) {
      const rect = toRect(element.getBoundingClientRect())
      if (!isPointInside(rect, clientX, clientY)) continue

      const area = rect.width * rect.height
      if (area < matchedArea) {
        matchedId = containerId
        matchedArea = area
      }
    }

    return matchedId
  }

  return {
    itemElements,
    containerElements,
    handleElements,
    registerItem,
    registerMotionTarget,
    registerContainer,
    registerHandle,
    getContainerIdAtPoint,
  }
}

export function getItemKey(id: SortableId, containerId: string) {
  return `${containerId}:${id}`
}
