/** `_table-render` 的取值与测量细节：省略用的 title 文本、固定行的实测偏移。 */
import { ref, watch, type Ref } from 'vue'

/** 只有纯文本能安全当 `title`；数字转字符串，其它（组件、图标）交给调用方。 */
export function textOf(value: unknown): string | undefined {
  if (typeof value === 'string') return value
  if (typeof value === 'number') return String(value)
  return undefined
}

/** 省略列 hover 的完整文本：单元格取当前值，表头取字符串 header。 */
export const cellTitle = (cell: any) => textOf(cell.getValue?.())

export const headerTitle = (header: any) => textOf(header.column?.columnDef?.header)

/**
 * Sticky offsets for the pinned rows, in px. The first pinned row sits against the sticky header
 * (the caller's `calc` adds `--table-header-height`), and every following row is pushed down by the
 * measured height of the rows above it. Heights are floored so two rows can overlap by a fraction of
 * a pixel rather than leaving a hairline gap that the centre rows show through.
 */
export function usePinnedRowOffsets(
  bandRef: Ref<HTMLTableSectionElement | null>,
  count: () => number,
) {
  const offsets = ref<number[]>([])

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
      // Row heights follow their content (a taller cell, a two-line label), so re-measure on resize.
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
