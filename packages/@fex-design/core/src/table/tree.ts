/**
 * 树形数据 helper。TanStack 的树不是独立的 row model：`getSubRows` 把子行交给 row model，
 * `expanded` state 决定展开哪些，`row.depth` 决定缩进。所以这里不另建一套树结构，
 * 只提供三件渲染器/示例都要写的东西：读 children、算默认展开集合、数层级。
 */
export const tableChildrenKey = 'children'

export interface TableTreeOptions<TData> {
  /** 子行字段名，默认 `children`。 */
  childrenKey?: string
  /** 行 id 的取法，默认读 `row.id`；没有 id 字段时必须显式传。 */
  getRowId?: (row: TData, path: number[]) => string
}

/** 直接给 TanStack 的 `getSubRows` 用：没有子行时返回 `undefined`，叶子才不会显示展开按钮。 */
export function getTableSubRows<TData>(
  row: TData,
  childrenKey: string = tableChildrenKey,
): TData[] | undefined {
  if (typeof row !== 'object' || row === null) return undefined
  const children = (row as Record<string, unknown>)[childrenKey]
  return Array.isArray(children) && children.length > 0 ? (children as TData[]) : undefined
}

/**
 * 生成默认展开的 `expanded` state（展开到 `maxDepth` 层，默认全部展开）。
 * 直接写 `expanded: true` 也会展开全部；需要限制层级（只展开前两层）时才用这个。
 * 返回 TanStack 认识的 `Record<rowId, true>`，可以直接放进 `initialState.expanded`。
 */
export function getTableExpandedRowIds<TData>(
  rows: readonly TData[],
  {
    childrenKey = tableChildrenKey,
    getRowId,
    maxDepth = Number.POSITIVE_INFINITY,
  }: TableTreeOptions<TData> & { maxDepth?: number } = {},
): Record<string, boolean> {
  const expanded: Record<string, boolean> = {}
  const resolveId = (row: TData, path: number[]): string => {
    if (getRowId) return getRowId(row, path)
    const id = (row as { id?: unknown }).id
    return typeof id === 'string' || typeof id === 'number' ? String(id) : path.join('.')
  }
  const walk = (items: readonly TData[], depth: number, parentPath: number[]) => {
    items.forEach((row, index) => {
      const path = [...parentPath, index]
      const children = getTableSubRows(row, childrenKey)
      if (!children) return
      if (depth < maxDepth) expanded[resolveId(row, path)] = true
      walk(children, depth + 1, path)
    })
  }
  walk(rows, 0, [])
  return expanded
}

/** 树的最大层级（根层为 1）。用于给展开列预留缩进宽度。 */
export function getTableTreeDepth<TData>(
  rows: readonly TData[],
  { childrenKey = tableChildrenKey }: Pick<TableTreeOptions<TData>, 'childrenKey'> = {},
): number {
  let depth = 0
  const walk = (items: readonly TData[], level: number) => {
    depth = Math.max(depth, level)
    for (const row of items) {
      const children = getTableSubRows(row, childrenKey)
      if (children) walk(children, level + 1)
    }
  }
  walk(rows, 1)
  return depth
}
