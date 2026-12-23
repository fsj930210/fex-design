/** 渲染管线的取值与测量细节，从 Primitive 示例 helper 原样迁移，保持算法一致。 */
import { createEffect, createSignal, onCleanup, type Accessor } from 'solid-js'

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
 *
 * `band` is an accessor returning the `<tbody>` holding the pinned rows (set by a ref callback);
 * `count` is the pinned row count. Re-measures when either changes, and observes row size changes.
 */
export function usePinnedRowOffsets(
  band: () => HTMLTableSectionElement | undefined,
  count: () => number,
): Accessor<number[]> {
  const [offsets, setOffsets] = createSignal<number[]>([])

  createEffect(() => {
    const element = band()
    if (!element || count() === 0) {
      setOffsets([])
      return
    }
    const measure = () => {
      let offset = 0
      const next = [...element.rows].map((row) => {
        const current = Math.floor(offset)
        offset += row.getBoundingClientRect().height
        return current
      })
      setOffsets(next)
    }
    measure()
    const observer = new ResizeObserver(measure)
    for (const row of element.rows) observer.observe(row)
    onCleanup(() => observer.disconnect())
  })

  return offsets
}
