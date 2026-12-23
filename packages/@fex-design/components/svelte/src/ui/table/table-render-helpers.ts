/** 渲染管线的取值与测量细节，从 Primitive 示例 helper 原样迁移，保持算法一致。 */
import { cn } from '@fex-design/utils'
import type { TableClassNames, TableSemanticPart } from './table-types'

/** 语义部件 class 合并：基础 slot 类 + 调用方 classNames。 */
export function partClass(
  part: TableSemanticPart,
  base: string | undefined,
  classNames?: TableClassNames,
) {
  return cn(base, classNames?.[part])
}

/** 只有纯文本能安全当 `title`；数字转字符串，其它（Snippet、图标）交给调用方。 */
export function textOf(value: unknown): string | undefined {
  if (typeof value === 'string') return value
  if (typeof value === 'number') return String(value)
  return undefined
}

/** 省略列 hover 的完整文本：单元格取当前值，表头取字符串 header。 */
export const cellTitle = (cell: any) => textOf(cell.getValue?.())
export const headerTitle = (header: any) => textOf(header.column?.columnDef?.header)

/** 合并多个 Svelte style 字符串（跳过空值）。 */
export function mergeStyles(
  ...values: readonly (string | null | undefined)[]
): string | undefined {
  const merged = values.filter(Boolean).join(';')
  return merged || undefined
}

/**
 * 观察固定行所在 tbody，按行高计算每行的 sticky 偏移（px）。
 * 首行贴表头，后续行累加前面各行高度；高度向下取整避免亚像素缝。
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
