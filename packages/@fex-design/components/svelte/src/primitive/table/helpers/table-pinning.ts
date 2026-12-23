export type TablePinPosition = false | 'start' | 'end'

export interface TablePinnedColumnLike {
  id?: string
  getIsPinned?: () => TablePinPosition
  getStart?: (position: 'start' | 'end') => number
  getAfter?: (position: 'start' | 'end') => number
}

export interface TablePinnedHeaderLike {
  column: TablePinnedColumnLike
  getLeafHeaders?: () => ReadonlyArray<{ column: TablePinnedColumnLike }>
}

/** Svelte 的 style 属性是字符串，helper 直接拼出可写到 style 上的声明。 */
function styleString(entries: ReadonlyArray<readonly [string, string | number]>): string {
  return entries.map(([key, value]) => `${key}:${value}`).join(';')
}

/**
 * TanStack reports a group header's own column as its last leaf header
 * (`Person` -> `[department, person]`), so drop that trailing duplicate before measuring.
 */
export function getTableHeaderLeafColumns(
  header: TablePinnedHeaderLike,
): ReadonlyArray<TablePinnedColumnLike> {
  const raw = (header.getLeafHeaders?.() ?? []).map((leafHeader) => leafHeader.column)
  const seen = new Set<string>()
  const unique = raw.filter((column, index) => {
    const key = column.id ?? `leaf-${index}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
  const ownId = header.column.id
  const leavesOnly =
    unique.length > 1
      ? unique.filter((column, index) => !(index === unique.length - 1 && column.id === ownId))
      : unique
  return leavesOnly.length > 0 ? leavesOnly : unique.length > 0 ? unique : [header.column]
}

/**
 * Resolves the pin position of a header cell. TanStack builds header groups per pin region, so a
 * grouped header that crosses a region boundary is emitted once per region; its pin state is the
 * shared pin of the leaf columns it covers inside that region.
 */
export function getTableHeaderPinPosition(header: TablePinnedHeaderLike): TablePinPosition {
  const leaves = getTableHeaderLeafColumns(header)
  const first = leaves[0]?.getIsPinned?.() ?? false
  if (!first) return false
  return leaves.every((leaf) => (leaf.getIsPinned?.() ?? false) === first) ? first : false
}

export function getTableColumnPinStyles(column: TablePinnedColumnLike): string {
  const pinned = column.getIsPinned?.() ?? false
  if (pinned === 'start') {
    return styleString([
      ['position', 'sticky'],
      ['inset-inline-start', `${column.getStart?.('start') ?? 0}px`],
      ['z-index', 3],
    ])
  }
  if (pinned === 'end') {
    return styleString([
      ['position', 'sticky'],
      ['inset-inline-end', `${column.getAfter?.('end') ?? 0}px`],
      ['z-index', 3],
    ])
  }
  return ''
}

export function getTableHeaderPinStyles(header: TablePinnedHeaderLike): string {
  const pinned = getTableHeaderPinPosition(header)
  if (!pinned) return ''
  const leaves = getTableHeaderLeafColumns(header)
  if (pinned === 'start') {
    return styleString([
      ['position', 'sticky'],
      ['inset-inline-start', `${leaves[0]?.getStart?.('start') ?? 0}px`],
      ['z-index', 1],
    ])
  }
  return styleString([
    ['position', 'sticky'],
    ['inset-inline-end', `${leaves[leaves.length - 1]?.getAfter?.('end') ?? 0}px`],
    ['z-index', 1],
  ])
}
