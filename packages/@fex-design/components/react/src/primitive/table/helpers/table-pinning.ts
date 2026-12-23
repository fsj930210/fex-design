import type { CSSProperties } from 'react'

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

export function getTableColumnPinStyles(column: TablePinnedColumnLike): CSSProperties {
  const pinned = column.getIsPinned?.() ?? false
  if (pinned === 'start') {
    return {
      position: 'sticky',
      insetInlineStart: column.getStart?.('start') ?? 0,
      // Sticky footer cells sit at z-2; pinned cells must stay above them while scrolling.
      zIndex: 3,
    }
  }
  if (pinned === 'end') {
    return {
      position: 'sticky',
      insetInlineEnd: column.getAfter?.('end') ?? 0,
      zIndex: 3,
    }
  }
  return {}
}

export function getTableHeaderPinStyles(header: TablePinnedHeaderLike): CSSProperties {
  const pinned = getTableHeaderPinPosition(header)
  if (!pinned) return {}
  const leaves = getTableHeaderLeafColumns(header)
  if (pinned === 'start') {
    return {
      position: 'sticky',
      insetInlineStart: leaves[0]?.getStart?.('start') ?? 0,
      zIndex: 1,
    }
  }
  return {
    position: 'sticky',
    insetInlineEnd: leaves[leaves.length - 1]?.getAfter?.('end') ?? 0,
    zIndex: 1,
  }
}
