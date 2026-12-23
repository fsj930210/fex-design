import { getVirtualColumnWindow, type VirtualColumnWindow } from '@fex-design/core/table/use-table-options'
import { useSyncExternalStore } from 'react'
import { useTableScrollViewport } from './table-scroll-context'

export interface UseTableColumnVirtualOptions {
  /** 与渲染顺序一致的列宽数组。 */
  widths: readonly number[]
  /** 视口外额外渲染的列数。 */
  overscan?: number
  /** 固定列索引，始终渲染。 */
  pinnedIndices?: ReadonlySet<number>
  /** 关闭时退回全量渲染。 */
  enabled?: boolean
}

/**
 * 列虚拟化订阅层：把滚动视口的 scrollLeft / 宽度变化桥接成 core 计算的列窗口。
 *
 * 只订阅 scroll 与 resize，不做任何 DOM 测量之外的计算：窗口算法在 core，五框架共用。
 * 视口还没挂载时返回全量窗口，避免首帧空表。
 */
export function useTableColumnVirtual(options: UseTableColumnVirtualOptions): VirtualColumnWindow {
  const shell = useTableScrollViewport()
  const element = shell?.element ?? null
  const enabled = options.enabled !== false && Boolean(element)

  const subscribe = (onChange: () => void) => {
    if (!element || !enabled) return () => {}
    element.addEventListener('scroll', onChange, { passive: true })
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(onChange)
    observer?.observe(element)
    return () => {
      element.removeEventListener('scroll', onChange)
      observer?.disconnect()
    }
  }
  const getSnapshot = () => {
    if (!element || !enabled) return null
    return `${element.scrollLeft}:${element.clientWidth}:${options.widths.length}:${options.overscan ?? 3}`
  }
  // 把快照字符串与订阅绑成稳定引用：字符串变化即代表窗口需要重算。
  const revision = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  void revision
  if (!element || !enabled) {
    return {
      start: 0,
      end: options.widths.length,
      leadingWidth: 0,
      trailingWidth: 0,
      virtualized: false,
    }
  }
  return getVirtualColumnWindow({
    widths: options.widths,
    scrollLeft: element.scrollLeft,
    viewportWidth: element.clientWidth,
    ...(options.overscan === undefined ? {} : { overscan: options.overscan }),
    ...(options.pinnedIndices ? { pinnedIndices: options.pinnedIndices } : {}),
  })
}
