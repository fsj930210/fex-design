/** `_table-render` 的取值与测量细节：省略用的 title 文本、固定行的实测偏移。 */
import { useLayoutEffect, useState, type RefObject } from 'react'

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
 * Sticky offsets for the pinned rows, in px. The first pinned row sits against the sticky header
 * (the caller's `calc` adds `--table-header-height`), and every following row is pushed down by the
 * measured height of the rows above it. Heights are floored so two rows can overlap by a fraction of
 * a pixel rather than leaving a hairline gap that the centre rows show through.
 */
export function usePinnedRowOffsets(
  bandRef: RefObject<HTMLTableSectionElement | null>,
  count: number,
) {
  const [offsets, setOffsets] = useState<number[]>([])

  useLayoutEffect(() => {
    const band = bandRef.current
    if (!band || count === 0) {
      setOffsets([])
      return
    }
    const measure = () => {
      let offset = 0
      const next = [...band.rows].map((row) => {
        const current = Math.floor(offset)
        offset += row.getBoundingClientRect().height
        return current
      })
      setOffsets(next)
    }
    measure()
    // Row heights follow their content (a taller cell, a two-line label), so re-measure on resize.
    const observer = new ResizeObserver(measure)
    for (const row of band.rows) observer.observe(row)
    return () => observer.disconnect()
  }, [bandRef, count])

  return offsets
}
