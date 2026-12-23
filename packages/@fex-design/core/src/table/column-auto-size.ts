/**
 * 列宽自动测量：framework-neutral，不放 UI，不依赖任何框架或 TanStack 类型。
 * 语义对齐 AG Grid 的 fitCellContents：量表头 + 当前行模型的单元格文本，
 * 取最宽值加 padding，再 clamp 到列自身的 min/max，最后写回 setSize。
 */

export interface AutoSizeColumnLike {
  id: string
  columnDef?: { header?: unknown; minSize?: number; maxSize?: number }
  getSize?: () => number
  setSize?: (size: number) => void
}

export interface AutoSizeRowLike {
  getValue: (columnId: string) => unknown
}

export interface AutoSizeTableLike {
  getRowModel: () => { rows: readonly AutoSizeRowLike[] }
  getAllLeafColumns: () => readonly AutoSizeColumnLike[]
}

export interface ColumnAutoSizeMeasureContext {
  column: AutoSizeColumnLike
  table: AutoSizeTableLike
  /** 已经收集好的表头与单元格文本，宿主自定义 measure 时直接用。 */
  texts: readonly string[]
  font: string
}

export interface ColumnAutoSizeOptions {
  /** 返回这些文本渲染后的像素宽度。默认 canvas measureText，可换成量真实 DOM 单元格。 */
  measure?: (context: ColumnAutoSizeMeasureContext) => number
  /** 字体，默认 '14px sans-serif'，与默认测量器一致。 */
  font?: string
  /** 文本之外的额外宽度（cell padding + 排序图标），默认 32。 */
  padding?: number
  /** 是否把表头计入测量，默认 true（对齐 AG Grid skipHeader 默认 false）。 */
  includeHeader?: boolean
  /** 取整列文本；默认取 columnDef.header（仅字符串）与 row.getValue(id)。 */
  text?: (column: AutoSizeColumnLike, row: AutoSizeRowLike | undefined) => string | undefined
  /** 宽度下限，默认取 columnDef.minSize ?? 20。 */
  minSize?: number
  /** 宽度上限，默认取 columnDef.maxSize ?? Number.MAX_SAFE_INTEGER。 */
  maxSize?: number
}

export interface ColumnAutoSizeResult {
  id: string
  width: number
}

function defaultText(column: AutoSizeColumnLike, row: AutoSizeRowLike | undefined) {
  if (!row) {
    const header = column.columnDef?.header
    return typeof header === 'string' ? header : column.id
  }
  const value = row.getValue(column.id)
  return value == null ? '' : String(value)
}

function canvasMeasure(context: ColumnAutoSizeMeasureContext) {
  const fallback = () => {
    let longest = 0
    for (const text of context.texts) longest = Math.max(longest, text.length)
    return longest * 8
  }
  if (typeof document === 'undefined') return fallback()
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) return fallback()
  ctx.font = context.font
  let longest = 0
  for (const text of context.texts) longest = Math.max(longest, ctx.measureText(text).width)
  return longest
}

function measureColumn(
  column: AutoSizeColumnLike,
  table: AutoSizeTableLike,
  options: ColumnAutoSizeOptions,
) {
  const read = options.text ?? defaultText
  const rows = table.getRowModel().rows
  const texts: string[] = options.includeHeader === false ? [] : [read(column, undefined) ?? '']
  for (const row of rows) {
    const text = read(column, row)
    if (text) texts.push(text)
  }
  const font = options.font ?? '14px sans-serif'
  const raw = (options.measure ?? canvasMeasure)({ column, table, texts, font })
  const padding = options.padding ?? 32
  const min = options.minSize ?? column.columnDef?.minSize ?? 20
  const max = options.maxSize ?? column.columnDef?.maxSize ?? Number.MAX_SAFE_INTEGER
  return Math.round(Math.min(Math.max(raw + padding, min), max))
}

/** 对指定列逐个 auto-size，返回写回的宽度。未注册 setSize 的列会得到 NaN 宽度并被跳过。 */
export function autoSizeColumns(
  table: AutoSizeTableLike,
  columns: readonly AutoSizeColumnLike[],
  options: ColumnAutoSizeOptions = {},
): ColumnAutoSizeResult[] {
  const results: ColumnAutoSizeResult[] = []
  for (const column of columns) {
    if (typeof column.setSize !== 'function') continue
    const width = measureColumn(column, table, options)
    column.setSize(width)
    results.push({ id: column.id, width })
  }
  return results
}

/** 对全部叶列 auto-size。 */
export function autoSizeAllColumns(
  table: AutoSizeTableLike,
  options: ColumnAutoSizeOptions = {},
): ColumnAutoSizeResult[] {
  return autoSizeColumns(table, table.getAllLeafColumns(), options)
}
