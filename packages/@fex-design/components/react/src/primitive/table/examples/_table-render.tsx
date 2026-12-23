/** 公共表格渲染：把 TanStack 的 header / cell 渲染成项目 Table 部件，含 pinned、分组表头、
 *  pinned 行和空态行。示例只负责数据与列定义，不重复这套 DOM。 */
import type { ReactTable, RowData, TableFeatures } from '@fex-design/react/primitive/table'
import type { HTMLAttributes, ReactNode } from 'react'
import {
  tableEmptyClassName,
  tablePinnedBottomRowEdgeClassName,
  tablePinnedCellClassName,
  tablePinnedEndEdgeClassName,
  tablePinnedHeaderCellClassName,
  tablePinnedHeaderEndEdgeClassName,
  tablePinnedHeaderStartEdgeClassName,
  tablePinnedRowClassName,
  tablePinnedSeamHeaderCellClassName,
  tablePinnedStartEdgeClassName,
  tablePinnedTopRowEdgeClassName,
} from '@fex-design/components-styles/table'
import { cn } from '@fex-design/utils'
import { Fragment, useRef, type CSSProperties, type ReactElement } from 'react'
import {
  getTableColumnAlignClassName,
  getTableColumnEllipsis,
  getTableColumnEllipsisTitle,
  getTableColumnPinStyles,
  getTableHeaderLeafColumns,
  getTableHeaderPinPosition,
  getTableHeaderPinStyles,
  getTableOrderedLeafColumns,
  getTableVisibleCells,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableColumnResizeHandle,
  TableFooter,
  TableRoot,
  TableRow,
  type TableRootProps,
  type TableScrollOptions,
} from '@fex-design/react/primitive/table'
import { TableColGroup } from './_table-col-group'
import { cellTitle, headerTitle, usePinnedRowOffsets } from './_table-render-helpers'

export function RenderTable<TFeatures extends TableFeatures, TData extends RowData>({
  table, scroll, loading, empty, className, border, striped, density, sticky, hoverable,
  onScroll, ref, footer, footerSticky, getHeaderProps, getCellProps, getRowProps,
  /** 包装整个表头单元（拿到已渲染的 TableHead 元素），用于把右键菜单等挂到整块表头上。 */
  wrapHeader,
}: {
  table: ReactTable<TFeatures, TData>
  scroll?: TableScrollOptions
  loading?: TableRootProps['loading']
  /** 空态内容。给了就在 body 里渲染一行跨所有列的单元格，没给就不插入任何行。 */
  empty?: ReactNode
  /** 透传到 `TableRoot.containerClassName`，用于在容器上覆盖 CSS 变量。 */
  className?: string
  /** 完整网格；透传 `TableRoot.border`。 */
  border?: boolean
  /** 斑马纹；透传 `TableRoot.striped`。 */
  striped?: boolean
  /** 密度预设；透传 `TableRoot.density`。 */
  density?: TableRootProps['density']
  /** 页面级吸顶；透传 `TableRoot.sticky`。 */
  sticky?: TableRootProps['sticky']
  /** 行 hover 开关；透传 `TableRoot.hoverable`。 */
  hoverable?: boolean
  onScroll?: TableRootProps['onScroll']
  /** 命令式滚动句柄；透传 `TableRoot` 的 `ref`。 */
  ref?: TableRootProps['ref']
  /** 合计行内容（跨列/固定列由调用方拼），渲染在 `TableFooter` 里。 */
  footer?: ReactNode
  /** 合计行吸底；透传 `TableFooter.sticky`。 */
  footerSticky?: boolean
  /** 额外属性（含 ref / onPointerDown / style）会与 pinned 样式合并。 */
  getHeaderProps?: (header: any) => HTMLAttributes<HTMLElement> | undefined
  getCellProps?: (cell: any) => HTMLAttributes<HTMLElement> | undefined
  getRowProps?: (row: any) => HTMLAttributes<HTMLElement> | undefined
  wrapHeader?: (header: any, node: ReactElement) => ReactNode
}) {
  const leafColumns = getTableOrderedLeafColumns(table)
  const startLeafColumns = (table as any).getStartVisibleLeafColumns?.() ?? []
  const centerLeafColumns = (table as any).getCenterVisibleLeafColumns?.() ?? []
  const endLeafColumns = (table as any).getEndVisibleLeafColumns?.() ?? []
  const startEdgeId = startLeafColumns[startLeafColumns.length - 1]?.id
  const endEdgeId = endLeafColumns[0]?.id
  // Both seams are the *end* edge of a cell: the last pinned-start column, and the last centre column
  // (which only borders a seam when something is pinned to the end). Whatever cell ends there drops its separator.
  const startSeamId = startLeafColumns.length > 0 ? startEdgeId : undefined
  const endSeamId =
    endLeafColumns.length > 0 ? centerLeafColumns[centerLeafColumns.length - 1]?.id : undefined
  const headerClassName = (header: any) => {
    const position = getTableHeaderPinPosition(header)
    const leaves = getTableHeaderLeafColumns(header)
    const lastLeafId = leaves[leaves.length - 1]?.id
    const onSeam = lastLeafId === startSeamId || lastLeafId === endSeamId
    if (!position) return onSeam ? tablePinnedSeamHeaderCellClassName : undefined
    return cn(
      tablePinnedHeaderCellClassName,
      position === 'start' && leaves[leaves.length - 1]?.id === startEdgeId
        ? tablePinnedHeaderStartEdgeClassName
        : undefined,
      position === 'end' && leaves[0]?.id === endEdgeId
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
      position === 'start' && column.id === startEdgeId ? tablePinnedStartEdgeClassName : undefined,
      position === 'end' && column.id === endEdgeId ? tablePinnedEndEdgeClassName : undefined,
    )
  }
  // TanStack builds header groups per pin region, so a group whose leaves live in different regions
  // splits into one cell per region; rendering the three regions row by row keeps each colSpan inside one region.
  const headerGroups = (() => {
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
  })()
  // Row pinning renders as three <tbody> bands, and each pinned <tr> is sticky on its own. Sticking
  // the row group instead lets Blink repaint scrolling rows over the band. Rows have no fixed
  // height, so the sticky offsets are measured: every row's own height pushes the next row down.
  const topRows: any[] = (table as any).getTopRows?.() ?? []
  const centerRows: any[] = (table as any).getCenterRows?.() ?? []
  const bottomRows: any[] = (table as any).getBottomRows?.() ?? []
  const topBandRef = useRef<HTMLTableSectionElement>(null)
  const bottomBandRef = useRef<HTMLTableSectionElement>(null)
  const topOffsets = usePinnedRowOffsets(topBandRef, topRows.length)
  const bottomOffsets = usePinnedRowOffsets(bottomBandRef, bottomRows.length)
  const hasPinnedRows = topRows.length + bottomRows.length > 0
  const bodyRows: any[] = hasPinnedRows ? centerRows : table.getRowModel().rows
  const renderRows = (rows: any[], pin?: { offsets: number[]; position: 'top' | 'bottom' }) =>
    rows.map((row: any, index: number) => {
      const last = index === rows.length - 1
      const rowExtra = getRowProps?.(row)
      return (
        <TableRow
          {...rowExtra}
          key={row.id}
          data-state={row.getIsSelected?.() ? 'selected' : undefined}
          data-pinned={row.getIsPinned?.() || undefined}
          className={cn(
            pin
              ? cn(
                  tablePinnedRowClassName,
                  pin.position === 'top'
                    ? cn(last && tablePinnedTopRowEdgeClassName)
                    : cn(index === 0 && tablePinnedBottomRowEdgeClassName),
                )
              : undefined,
            rowExtra?.className as string | undefined,
          )}
          style={
            {
              ...(pin
                ? {
                    top:
                      pin.position === 'top'
                        ? `calc(var(--table-header-height, 0px) + ${pin.offsets[index] ?? 0}px)`
                        : undefined,
                    bottom:
                      pin.position === 'bottom'
                        ? `${pin.offsets[rows.length - 1 - index] ?? 0}px`
                        : undefined,
                  }
                : {}),
              ...rowExtra?.style,
            } as CSSProperties
          }
        >
          {getTableVisibleCells(table, row).map((cell: any) => {
            const cellExtra = getCellProps?.(cell)
            const ellipsis = getTableColumnEllipsis(cell.column)
            return (
              <TableCell
                {...cellExtra}
                key={cell.id}
                ellipsis={ellipsis}
                title={
                  ellipsis && getTableColumnEllipsisTitle(cell.column) ? cellTitle(cell) : undefined
                }
                style={{ ...getTableColumnPinStyles(cell.column), ...cellExtra?.style }}
                className={cn(
                  cellClassName(cell.column),
                  getTableColumnAlignClassName(cell.column),
                  cellExtra?.className as string | undefined,
                )}
              >
                <table.FlexRender cell={cell} />
              </TableCell>
            )
          })}
        </TableRow>
      )
    })
  return (
    <TableRoot
      {...({
        containerClassName: className,
        scroll,
        loading,
        border,
        striped,
        density,
        sticky,
        hoverable,
        onScroll,
        ref,
      } as TableRootProps)}
    >
      <TableColGroup columns={leafColumns} />
      <TableHeader>
        {headerGroups.map((group) => (
          <TableRow key={group.id}>
            {group.headers.map((header: any, index: number) => {
              const headerExtra = getHeaderProps?.(header)
              const ellipsis = getTableColumnEllipsis(header.column)
              const node = (
                <TableHead
                  {...headerExtra}
                  key={`${header.id}-${index}`}
                  colSpan={header.colSpan}
                  ellipsis={ellipsis}
                  title={
                    ellipsis && getTableColumnEllipsisTitle(header.column)
                      ? headerTitle(header)
                      : undefined
                  }
                  style={{ ...getTableHeaderPinStyles(header), ...headerExtra?.style }}
                  className={cn(
                    headerClassName(header),
                    getTableColumnAlignClassName(header.column),
                    headerExtra?.className as string | undefined,
                  )}
                >
                  {header.isPlaceholder ? null : (
                    <>
                      <table.FlexRender header={header} />
                      <TableColumnResizeHandle header={header} />
                    </>
                  )}
                </TableHead>
              )
              if (!wrapHeader) return node
              return <Fragment key={`${header.id}-${index}`}>{wrapHeader(header, node)}</Fragment>
            })}
          </TableRow>
        ))}
      </TableHeader>
      {topRows.length > 0 ? (
        <TableBody ref={topBandRef}>
          {renderRows(topRows, { offsets: topOffsets, position: 'top' })}
        </TableBody>
      ) : null}
      <TableBody>
        {bodyRows.length === 0 && empty !== undefined ? (
          <TableRow>
            <TableCell colSpan={leafColumns.length}>
              <div className={tableEmptyClassName}>{empty}</div>
            </TableCell>
          </TableRow>
        ) : (
          renderRows(bodyRows)
        )}
      </TableBody>
      {bottomRows.length > 0 ? (
        <TableBody ref={bottomBandRef}>
          {renderRows(bottomRows, { offsets: bottomOffsets, position: 'bottom' })}
        </TableBody>
      ) : null}
      {footer === undefined ? null : (
        <TableFooter sticky={Boolean(footerSticky)}>{footer}</TableFooter>
      )}
    </TableRoot>
  )
}
