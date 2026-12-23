/** 渲染管线的几何计算：pinned 列/行的分段、接缝判定与样式类。
 * 从 primitive/table/examples/_table-render 迁移，判定逻辑保持完全一致。 */
import {
  tablePinnedCellClassName,
  tablePinnedEndEdgeClassName,
  tablePinnedHeaderCellClassName,
  tablePinnedHeaderEndEdgeClassName,
  tablePinnedHeaderStartEdgeClassName,
  tablePinnedSeamHeaderCellClassName,
  tablePinnedStartEdgeClassName,
} from '@fex-design/components-styles/table'
import { cn } from '@fex-design/utils'
import type { Table } from '@tanstack/table-core'
import {
  getTableHeaderLeafColumns,
  getTableHeaderPinPosition,
  getTableOrderedLeafColumns,
} from '@fex-design/solid/primitive/table'
import { createMemo } from 'solid-js'

/**
 * `getTable` 是 accessor：所有派生值都通过 `createMemo` 读取 table 的响应式状态，
 * 列顺序 / 显隐 / 固定区变化时自动重算。
 */
export function useTableRenderGeometry(getTable: () => Table<any, any>) {
  const leafColumns = createMemo(() => getTableOrderedLeafColumns(getTable()))
  const startLeafColumns = createMemo(
    () => (getTable() as any).getStartVisibleLeafColumns?.() ?? [],
  )
  const centerLeafColumns = createMemo(
    () => (getTable() as any).getCenterVisibleLeafColumns?.() ?? [],
  )
  const endLeafColumns = createMemo(() => (getTable() as any).getEndVisibleLeafColumns?.() ?? [])
  const startEdgeId = () => startLeafColumns()[startLeafColumns().length - 1]?.id
  const endEdgeId = () => endLeafColumns()[0]?.id
  const startSeamId = () => (startLeafColumns().length > 0 ? startEdgeId() : undefined)
  const endSeamId = () =>
    endLeafColumns().length > 0 ? centerLeafColumns()[centerLeafColumns().length - 1]?.id : undefined

  const headerClassName = (header: any) => {
    const position = getTableHeaderPinPosition(header)
    const leaves = getTableHeaderLeafColumns(header)
    const lastLeafId = leaves[leaves.length - 1]?.id
    const onSeam = lastLeafId === startSeamId() || lastLeafId === endSeamId()
    if (!position) return onSeam ? tablePinnedSeamHeaderCellClassName : undefined
    return cn(
      tablePinnedHeaderCellClassName,
      position === 'start' && lastLeafId === startEdgeId()
        ? tablePinnedHeaderStartEdgeClassName
        : undefined,
      position === 'end' && leaves[0]?.id === endEdgeId()
        ? tablePinnedHeaderEndEdgeClassName
        : undefined,
      onSeam ? tablePinnedSeamHeaderCellClassName : undefined,
    )
  }

  const cellClassName = (column: any) => {
    const position = column.getIsPinned?.() ?? false
    if (!position) return undefined
    return cn(
      tablePinnedCellClassName,
      position === 'start' && column.id === startEdgeId() ? tablePinnedStartEdgeClassName : undefined,
      position === 'end' && column.id === endEdgeId() ? tablePinnedEndEdgeClassName : undefined,
    )
  }

  // TanStack 按 pin 区构建 header groups；跨区的分组会拆成每区一个单元格。
  // 逐行拼接三个区，保证每个单元格的 colSpan 都在同一区内。
  const headerGroups = createMemo(() => {
    const table = getTable() as any
    const start = table.getStartHeaderGroups?.() ?? []
    const center = table.getCenterHeaderGroups?.() ?? []
    const end = table.getEndHeaderGroups?.() ?? []
    if (start.length === 0 && end.length === 0) return getTable().getHeaderGroups()
    const rowCount = Math.max(start.length, center.length, end.length)
    return Array.from({ length: rowCount }, (_, rowIndex) => ({
      id: `pinned-row-${rowIndex}`,
      headers: [
        ...(start[rowIndex]?.headers ?? []),
        ...(center[rowIndex]?.headers ?? []),
        ...(end[rowIndex]?.headers ?? []),
      ],
    }))
  })

  return { leafColumns, headerGroups, headerClassName, cellClassName }
}
