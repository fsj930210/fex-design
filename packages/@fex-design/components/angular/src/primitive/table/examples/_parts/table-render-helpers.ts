/** `table-render` 的取值与测量细节：省略用的 title 文本、固定行的实测偏移。 */
import { effect, signal, type Signal } from '@angular/core'

/** 只有纯文本能安全当 `title`；数字转字符串，其它（模板、图标）交给调用方。 */
export function textOf(value: unknown): string | undefined {
  if (typeof value === 'string') return value
  if (typeof value === 'number') return String(value)
  return undefined
}

/** 省略列 hover 的完整文本：单元格取当前值，表头取字符串 header。 */
export const cellTitle = (cell: any): string | undefined => textOf(cell.getValue?.())

export const headerTitle = (header: any): string | undefined =>
  textOf(header.column?.columnDef?.header)

export function getTableColumnWidth(column: any): string | null {
  const size = column.getSize?.() ?? column.columnDef?.size
  if (typeof size === 'number') return `${size}px`
  return typeof size === 'string' && size ? size : null
}

/**
 * Sticky offsets for the pinned rows, in px. The first pinned row sits against the sticky header
 * (the caller's `calc` adds `--table-header-height`), and every following row is pushed down by the
 * measured height of the rows above it. Heights are floored so two rows can overlap by a fraction of
 * a pixel rather than leaving a hairline gap that the centre rows show through.
 */
export function usePinnedRowOffsets(
  band: Signal<HTMLTableSectionElement | null>,
  count: () => number,
): Signal<number[]> {
  const offsets = signal<number[]>([])
  effect((onCleanup) => {
    const element = band()
    if (!element || count() === 0) {
      offsets.set([])
      return
    }
    const measure = () => {
      let offset = 0
      const next = Array.from(element.rows).map((row) => {
        const current = Math.floor(offset)
        offset += row.getBoundingClientRect().height
        return current
      })
      offsets.set(next)
    }
    measure()
    const observer = new ResizeObserver(measure)
    for (const row of Array.from(element.rows)) observer.observe(row)
    onCleanup(() => observer.disconnect())
  })
  return offsets.asReadonly()
}
