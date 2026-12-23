/** RenderTable 的几何计算：pinned 列/行的分段、接缝判定与样式类。 */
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
import {
  getTableHeaderLeafColumns,
  getTableHeaderPinPosition,
  getTableOrderedLeafColumns,
} from '@fex-design/vue/primitive/table'
import { computed } from 'vue'

export function useTableRenderGeometry(getTable: () => any) {
  const leafColumns = computed(() => getTableOrderedLeafColumns(getTable()))
  const startLeafColumns = computed(() => (getTable() as any).getStartVisibleLeafColumns?.() ?? [])
  const centerLeafColumns = computed(() => (getTable() as any).getCenterVisibleLeafColumns?.() ?? [])
  const endLeafColumns = computed(() => (getTable() as any).getEndVisibleLeafColumns?.() ?? [])
  const startEdgeId = computed(() => startLeafColumns.value[startLeafColumns.value.length - 1]?.id)
  const endEdgeId = computed(() => endLeafColumns.value[0]?.id)
  // Both seams are the *end* edge of a cell: the last pinned-start column, and the last centre column
  // (which only borders a seam when something is pinned to the end). Whatever cell ends there drops
  // its separator, because the edge band already draws the seam.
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

  // TanStack builds header groups per pin region, so a group whose leaves live in different regions
  // splits into one cell per region. Rendering the three regions row by row keeps every cell's
  // colSpan inside a single region, which is what makes a grouped header pinnable at all.
  const headerGroups = computed(() => {
    const table = getTable() as any
    const start = table.getStartHeaderGroups?.() ?? []
    const center = table.getCenterHeaderGroups?.() ?? []
    const end = table.getEndHeaderGroups?.() ?? []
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

  // Row pinning renders as three <tbody> bands, and each pinned <tr> is sticky on its own. Sticking
  // the row group instead lets Blink repaint scrolling rows over the band. Rows have no fixed
  // height, so the sticky offsets are measured: every row's own height pushes the next row down.
  const topRows = computed<any[]>(() => (getTable() as any).getTopRows?.() ?? [])
  const centerRows = computed<any[]>(() => (getTable() as any).getCenterRows?.() ?? [])
  const bottomRows = computed<any[]>(() => (getTable() as any).getBottomRows?.() ?? [])
  const hasPinnedRows = computed(() => topRows.value.length + bottomRows.value.length > 0)
  const bodyRows = computed<any[]>(() =>
    hasPinnedRows.value ? centerRows.value : getTable().getRowModel().rows,
  )

  return {
    leafColumns,
    headerGroups,
    headerClassName,
    cellClassName,
    topRows,
    centerRows,
    bottomRows,
    bodyRows,
  }
}
