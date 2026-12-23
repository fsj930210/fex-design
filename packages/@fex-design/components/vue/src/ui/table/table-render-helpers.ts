import type { Ref } from 'vue'
import { ref, watch } from 'vue'

/** 只有纯文本能安全当 `title`；数字转字符串，其它（JSX、图标）交给调用方。 */
export function textOf(value: unknown): string | undefined {
  if (typeof value === 'string') return value
  if (typeof value === 'number') return String(value)
  return undefined
}

/** 省略列 hover 的完整文本：单元格取当前值，表头取字符串 header。 */
export const cellTitle = (cell: any) => textOf(cell.getValue?.())
export const headerTitle = (header: any) => textOf(header.column?.columnDef?.header)

/**
 * Sticky offsets for the pinned rows, in px. The first pinned row sits against the sticky header,
 * and every following row is pushed down by the measured height of the rows above it. Heights are
 * floored so two rows can overlap by a fraction of a pixel rather than leaving a hairline gap.
 */
export function usePinnedRowOffsets(
  bandRef: Ref<HTMLTableSectionElement | null>,
  count: () => number,
) {
  const offsets = ref<number[]>([])
  // 行高来自真实 DOM 布局；在补丁提交后测量，并用 ResizeObserver 跟踪字体/缩放/分组变化。
  watch(
    [bandRef, count],
    ([band, currentCount], _previous, onCleanup) => {
      if (!band || currentCount === 0) {
        offsets.value = []
        return
      }
      const measure = () => {
        let offset = 0
        offsets.value = [...band.rows].map((row) => {
          const current = Math.floor(offset)
          offset += row.getBoundingClientRect().height
          return current
        })
      }
      measure()
      const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure)
      if (observer) {
        for (const row of band.rows) observer.observe(row)
      }
      onCleanup(() => observer?.disconnect())
    },
    { immediate: true, flush: 'post' },
  )
  return offsets
}
