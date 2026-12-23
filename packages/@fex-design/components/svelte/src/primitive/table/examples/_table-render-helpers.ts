/** `_table-render` 的取值与测量细节：省略用的 title 文本、固定行的实测偏移。 */

/** `wrapHeader` 渲染片段可注入到默认表头单元格上的额外属性与 action。 */
export interface HeaderCellExtra {
  attrs?: Record<string, any>
  elementAction?: ((node: HTMLElement) => { destroy: () => void } | void) | undefined
}

/** 只有纯文本能安全当 `title`；数字转字符串，其它（Svelte snippet、图标）交给调用方。 */
export function textOf(value: unknown): string | undefined {
  if (typeof value === 'string') return value
  if (typeof value === 'number') return String(value)
  return undefined
}

/** 省略列 hover 的完整文本：单元格取当前值，表头取字符串 header。 */
export const cellTitle = (cell: any) => textOf(cell.getValue?.())

export const headerTitle = (header: any) => textOf(header.column?.columnDef?.header)

/** 合并多个 style 字符串（跳过空值）。 */
export function mergeStyles(
  ...values: readonly (string | null | undefined)[]
): string | undefined {
  const merged = values.filter(Boolean).join(';')
  return merged || undefined
}

/**
 * Sticky offsets for the pinned rows, in px. 首行贴表头（调用方的 `calc` 会加上
 * `--table-header-height`），后面的行按前面各行的实测高度累加。高度向下取整，避免亚像素缝。
 */
export function usePinnedRowOffsets(
  band: HTMLTableSectionElement | null | undefined,
  listener: (offsets: number[]) => void,
): () => void {
  if (!band) {
    listener([])
    return () => {}
  }
  const measure = () => {
    let offset = 0
    const next = [...band.rows].map((row) => {
      const current = Math.floor(offset)
      offset += row.getBoundingClientRect().height
      return current
    })
    listener(next)
  }
  measure()
  if (typeof ResizeObserver === 'undefined') return () => {}
  const observer = new ResizeObserver(measure)
  for (const row of band.rows) observer.observe(row)
  return () => observer.disconnect()
}
