import { computed, effect, signal, type Signal } from '@angular/core'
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
 * Angular 列虚拟化订阅层：把滚动视口的 scrollLeft / 宽度变化桥接成 core 计算的列窗口。
 * 只能在注入上下文中调用；effect 仅负责订阅外部 DOM，窗口本身是 computed。
 */
export function injectTableColumnVirtual(
  options: () => UseTableColumnVirtualOptions,
): Signal<VirtualColumnWindow> {
  const shell = useTableScrollViewport()
  const revision = signal(0)

  effect((onCleanup) => {
    const element = shell?.element() ?? null
    const config = options()
    if (!element || config.enabled === false) return
    const onChange = () => revision.update((value) => value + 1)
    element.addEventListener('scroll', onChange, { passive: true })
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(onChange)
    observer?.observe(element)
    onCleanup(() => {
      element.removeEventListener('scroll', onChange)
      observer?.disconnect()
    })
  })

  return computed(() => {
    revision()
    const element = shell?.element() ?? null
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
  })
}
