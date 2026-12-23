/** 序号列的编号范围：`page` 每页从 1 重新数，`all` 跨页连续。 */
export type TableRowNumberScope = 'page' | 'all'

export interface TableRowNumberOptions {
  scope?: TableRowNumberScope
  /** 分页状态；传了才能把 `page` 算法对齐到当前页。 */
  pagination?: { pageIndex: number; pageSize: number }
}

/**
 * 把展示序号转成列上显示的编号。
 *
 * `displayIndex` 传 `row.getDisplayIndex()`：当前显示顺序、分页之前的零基下标。不要传 `row.index`，
 * 那是原始数据下标，排序或筛选后和屏幕上看到的顺序对不上。
 */
export function getTableRowNumber(
  displayIndex: number,
  { scope = 'page', pagination }: TableRowNumberOptions = {},
) {
  const pageSize = pagination?.pageSize ?? 0
  // 不分页、单页（pageSize 为 Infinity）和 `all` 都按显示顺序数，没必要再减页首。
  if (scope === 'all' || !Number.isFinite(pageSize) || pageSize <= 0) return displayIndex + 1
  const pageStart = (pagination?.pageIndex ?? 0) * pageSize
  // 展开行可以越过分页切片，展示位置落在页首之前时按显示顺序编号。
  return displayIndex < pageStart ? displayIndex + 1 : displayIndex - pageStart + 1
}
