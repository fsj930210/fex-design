import type { CellData, ReactTable, RowData, TableFeatures } from '@tanstack/react-table'
import { tableAlignClassName, type TableColumnAlign } from './table-align'

/** 省略开关的详细形态。`title: false` 只截断，不把完整文本塞进 `title`。 */
export interface TableColumnEllipsisOptions {
  /** 纯文本自动补 `title`，默认 `true`；`false` 时由调用方自己给提示（Tooltip 等）。 */
  title?: boolean
}

export type { TableColumnAlign }

declare module '@tanstack/table-core' {
  interface ColumnMeta<
    TFeatures extends TableFeatures,
    TData extends RowData,
    TValue extends CellData = CellData,
  > {
    /**
     * 列级省略开关。渲染器读到它就给对应的 `TableCell` / `TableHead` 传 `ellipsis`；
     * 手写行时也可以直接读 `meta.ellipsis` 自己判断。
     */
    ellipsis?: boolean | TableColumnEllipsisOptions
    /**
     * 列级水平对齐。渲染器把它换算成 `text-start` / `text-center` / `text-end`，
     * 表头与单元格一起生效；手写行时用 `getTableColumnAlignClassName(column)`。
     */
    align?: TableColumnAlign
  }
}

/** 列是否开启省略。读 `meta.ellipsis`，容忍没有 meta 的列。 */
export function getTableColumnEllipsis(column: any): boolean {
  return Boolean(column?.columnDef?.meta?.ellipsis)
}

/**
 * 省略时是否自动补 `title`，默认 `true`。`meta.ellipsis: { title: false }` 表示只要截断：
 * 复杂内容（带链接、徽标）的完整值应该由调用方用 Tooltip 之类的部件给出。
 */
export function getTableColumnEllipsisTitle(column: any): boolean {
  const ellipsis = column?.columnDef?.meta?.ellipsis
  if (typeof ellipsis === 'object' && ellipsis !== null) return ellipsis.title !== false
  return true
}

/** 列对齐换算成的 Tailwind 类；没有 `meta.align` 时返回 `undefined`，沿用表头默认的左对齐。 */
export function getTableColumnAlignClassName(column: any): string | undefined {
  return tableAlignClassName(column?.columnDef?.meta?.align as TableColumnAlign | undefined)
}

/**
 * Visible leaf columns in definition order. Falls back to all leaf columns when the visibility
 * feature is not registered, so a minimal table without `columnVisibilityFeature` still renders.
 */
export function getTableLeafColumns<TFeatures extends TableFeatures, TData extends RowData>(
  table: ReactTable<TFeatures, TData>,
) {
  return (table as any).getVisibleLeafColumns?.() ?? table.getAllLeafColumns()
}

/**
 * Leaf columns in render order: pinned start, center, pinned end. `getVisibleLeafColumns()` keeps the
 * column-definition order, which stops matching the header once a pinned column is not already at an
 * edge of the definition order. Use this whenever a table is rendered by hand instead of through a
 * fixed renderer.
 */
export function getTableOrderedLeafColumns<TFeatures extends TableFeatures, TData extends RowData>(
  table: ReactTable<TFeatures, TData>,
) {
  const start = (table as any).getStartVisibleLeafColumns?.() ?? []
  const center = (table as any).getCenterVisibleLeafColumns?.() ?? []
  const end = (table as any).getEndVisibleLeafColumns?.() ?? []
  if (start.length === 0 && end.length === 0) {
    return getTableLeafColumns(table)
  }
  return [...start, ...center, ...end]
}

/**
 * A row's cells in the same render order as `getTableOrderedLeafColumns`, so a hand-rendered body
 * lines up with a pinned header. Cells for hidden columns are dropped by the ordered column list.
 */
export function getTableVisibleCells<TFeatures extends TableFeatures, TData extends RowData>(
  table: ReactTable<TFeatures, TData>,
  row: any,
) {
  const columns = getTableOrderedLeafColumns(table)
  const cells = row.getAllCellsByColumnId()
  return columns.map((column: any) => cells[column.id]).filter(Boolean)
}
