import {
  getVirtualColumnWindow,
  type VirtualColumnWindow,
} from '@fex-design/core/table/use-table-options'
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
 * Svelte 列虚拟化订阅层：把滚动视口的 scrollLeft / 宽度变化桥接成 core 计算的列窗口。
 * 返回值是 getter，配合 `$derived` 使用；$effect 只负责订阅外部 DOM。
 */
export function createTableColumnVirtual(
  options: () => UseTableColumnVirtualOptions,
): () => VirtualColumnWindow {
  const shell = useTableScrollViewport()
  let revision = $state(0)

  $effect(() => {
    const element = shell?.element ?? null
    const config = options()
    if (!element || config.enabled === false) return
    const onChange = () => {
      revision += 1
    }
    element.addEventListener('scroll', onChange, { passive: true })
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(onChange)
    observer?.observe(element)
    return () => {
      element.removeEventListener('scroll', onChange)
      observer?.disconnect()
    }
  })

  return () => {
    revision
    const element = shell?.element ?? null
    const config = options()
    if (!element || config.enabled === false) {
      return {
        start: 0,
        end: config.widths.length,
        leadingWidth: 0,
        trailingWidth: 0,
        virtualized: false,
      }
    }
    return getVirtualColumnWindow({
      widths: config.widths,
      scrollLeft: element.scrollLeft,
      viewportWidth: element.clientWidth,
      ...(config.overscan === undefined ? {} : { overscan: config.overscan }),
      ...(config.pinnedIndices ? { pinnedIndices: config.pinnedIndices } : {}),
    })
  }
}
