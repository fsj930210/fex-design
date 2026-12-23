/** 渲染管线的几何计算：pinned 列/行的分段、接缝判定与样式类。
 * 从 primitive/table 的渲染算法迁移，判定逻辑保持完全一致。 */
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
import type { Table } from '@tanstack/vue-table'
import { computed } from 'vue'
import {
  getTableHeaderLeafColumns,
  getTableHeaderPinPosition,
  getTableOrderedLeafColumns,
} from '@fex-design/vue/primitive/table'

export function useTableRenderGeometry(table: Table<any, any>) {
  const leafColumns = computed(() => getTableOrderedLeafColumns(table))
  const startLeafColumns = computed(() => (table as any).getStartVisibleLeafColumns?.() ?? [])
  const centerLeafColumns = computed(() => (table as any).getCenterVisibleLeafColumns?.() ?? [])
  const endLeafColumns = computed(() => (table as any).getEndVisibleLeafColumns?.() ?? [])
  const startEdgeId = computed(() => startLeafColumns.value[startLeafColumns.value.length - 1]?.id)
  const endEdgeId = computed(() => endLeafColumns.value[0]?.id)
  const startSeamId = computed(() =>
    startLeafColumns.value.length > 0 ? startEdgeId.value : undefined,
  )
  const endSeamId = computed(() =>
    endLeafColumns.value.length > 0
      ? centerLeafColumns.value[centerLeafColumns.value.length - 1]?.id
      : undefined,
  )

  const headerClassName = (header: any) => {
    const position = getTableHeaderPinPosition(header)
    const leaves = getTableHeaderLeafColumns(header)
    const lastLeafId = leaves[leaves.length - 1]?.id
    const onSeam = lastLeafId === startSeamId.value || lastLeafId === endSeamId.value
    if (!position) return onSeam ? tablePinnedSeamHeaderCellClassName : undefined
    return cn(
      tablePinnedHeaderCellClassName,
      position === 'start' && lastLeafId === startEdgeId.value
        ? tablePinnedHeaderStartEdgeClassName
        : undefined,
      position === 'end' && leaves[0]?.id === endEdgeId.value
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
      position === 'start' && column.id === startEdgeId.value
        ? tablePinnedStartEdgeClassName
        : undefined,
      position === 'end' && column.id === endEdgeId.value
        ? tablePinnedEndEdgeClassName
        : undefined,
    )
  }

  // TanStack 按 pin 区构建 header groups；跨区的分组会拆成每区一个单元格。
  // 逐行拼接三个区，保证每个单元格的 colSpan 都在同一区内。
  const headerGroups = computed(() => {
    const start = (table as any).getStartHeaderGroups?.() ?? []
    const center = (table as any).getCenterHeaderGroups?.() ?? []
    const end = (table as any).getEndHeaderGroups?.() ?? []
    if (start.length === 0 && end.length === 0) return table.getHeaderGroups()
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
