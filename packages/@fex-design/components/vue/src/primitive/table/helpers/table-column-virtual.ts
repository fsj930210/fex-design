import {
  getVirtualColumnWindow,
  type VirtualColumnWindow,
} from '@fex-design/core/table/use-table-options'
import {
  computed,
  ref,
  toValue,
  watchEffect,
  type ComputedRef,
  type MaybeRefOrGetter,
} from 'vue'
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

/** Vue 列虚拟化订阅层：把滚动视口的 scrollLeft / 宽度变化桥接成 core 计算的列窗口。 */
export function useTableColumnVirtual(
  options: MaybeRefOrGetter<UseTableColumnVirtualOptions>,
): ComputedRef<VirtualColumnWindow> {
  const shell = useTableScrollViewport()
  const revision = ref(0)

  // 监听真实滚动视口的 DOM 事件与尺寸变化；这两者无法用 computed 表达，清理在 onCleanup。
  watchEffect((onCleanup) => {
    const element = shell.value?.element ?? null
    const config = toValue(options)
    if (!element || config.enabled === false) return
    const onChange = () => {
      revision.value += 1
    }
    element.addEventListener('scroll', onChange, { passive: true })
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(onChange)
    observer?.observe(element)
    onCleanup(() => {
      element.removeEventListener('scroll', onChange)
      observer?.disconnect()
    })
  })

  return computed(() => {
    revision.value
    const element = shell.value?.element ?? null
    const config = toValue(options)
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
