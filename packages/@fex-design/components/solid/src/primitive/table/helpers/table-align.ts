/**
 * 水平对齐。用逻辑方向而不是 left/right：`end` 在 RTL 下自动落到左侧，与 `text-end` 一致，
 * 也和 pinned 的 start/end 术语对齐。
 */
export type TableColumnAlign = 'start' | 'center' | 'end'

// 静态类名表：Tailwind 只扫描字面量，拼字符串生成 `text-${align}` 不会被产出。
const alignClassNames: Record<TableColumnAlign, string> = {
  start: 'text-start',
  center: 'text-center',
  end: 'text-end',
}

export function tableAlignClassName(align: TableColumnAlign | undefined): string | undefined {
  return align === undefined ? undefined : alignClassNames[align]
}
