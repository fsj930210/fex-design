/** 默认渲染管线：把 TanStack 的 header / cell 渲染成项目 Table 部件。
 * 从 primitive/table/examples/_table-render 迁移，算法、data-slot 与样式类保持完全一致；
 * UI 只在此处接入 classNames / styles 与可选的虚拟化，不复制或修改 Primitive 的行为。 */
import type { ReactTable } from '@tanstack/react-table'
import type { HTMLAttributes } from 'react'
import { tableEmptyClassName } from '@fex-design/components-styles/table'
import { cn } from '@fex-design/utils'
import { getTableTreeIndentPlan } from '@fex-design/core/table/use-table-options'
import type { VirtualColumnWindow } from '@fex-design/core/table/virtual-columns'
import { useRef, type Ref } from 'react'
import { TableBody, TableCaption, TableCell, TableColumnVirtualizer, TableFooter, TableRoot, TableRow, TableVirtualBody, type TableRootHandle, type TableRootProps, type TableScrollOptions } from '@fex-design/react/primitive/table'
import type {
  TableCellAttrs,
  TableClassNames,
  TableFooterConfig,
  TableHeadAttrs,
  TableStyles,
  TableVirtualOptions,
} from './table-types'
import type { TableHeaderContextMenu } from './table-render-header'
import { usePinnedRowOffsets } from './table-render-helpers'
import { renderTableRow } from './table-render-row'
import { useTableRenderGeometry } from './table-render-geometry'
import { partClass, TableHeaderRows } from './table-render-header'

function isFooterConfig(value: ReactNode | TableFooterConfig): value is TableFooterConfig {
  return typeof value === 'object' && value !== null && !('type' in value) && 'rows' in value
}

function TableColGroup({
  columns,
  columnWindow,
}: {
  columns: readonly any[]
  columnWindow?: VirtualColumnWindow
}) {
  const virtualized = Boolean(columnWindow?.virtualized)
  const visible = virtualized && columnWindow
    ? columns.slice(columnWindow.start, columnWindow.end)
    : columns
  return (
    <colgroup>
      {virtualized && columnWindow && columnWindow.leadingWidth > 0 ? (
        <col style={{ width: columnWindow.leadingWidth }} />
      ) : null}
      {visible.map((column: any) => {
        const size = column.getSize?.() ?? column.columnDef?.size
        return <col key={column.id} style={size ? { width: size } : undefined} />
      })}
      {virtualized && columnWindow && columnWindow.trailingWidth > 0 ? (
        <col style={{ width: columnWindow.trailingWidth }} />
      ) : null}
    </colgroup>
  )
}

export interface RenderTableProps {
  table: ReactTable<any, any, any>
  scroll?: TableScrollOptions
  loading?: TableRootProps['loading']
  empty?: ReactNode
  border?: boolean
  striped?: boolean
  density?: TableRootProps['density']
  sticky?: TableRootProps['sticky']
  hoverable?: boolean
  onScroll?: TableRootProps['onScroll']
  rootRef?: Ref<TableRootHandle>
  caption?: ReactNode
  footer?: ReactNode | TableFooterConfig
  footerSticky?: boolean
  virtual?: boolean | TableVirtualOptions
  onRow?: (row: any, index: number) => HTMLAttributes<HTMLElement> | undefined
  onHeaderRow?: (headerGroup: any, index: number) => HTMLAttributes<HTMLElement> | undefined
  onCell?: (cell: any) => TableCellAttrs | undefined
  onHeaderCell?: (header: any) => TableHeadAttrs | undefined
  contextMenu?: TableHeaderContextMenu
  classNames?: TableClassNames
  styles?: TableStyles
}

export function RenderTable({
  table,
  scroll,
  loading,
  empty,
  border,
  striped,
  density,
  sticky,
  hoverable,
  onScroll,
  rootRef,
  caption,
  footer,
  footerSticky,
  virtual,
  onRow,
  onHeaderRow,
  onCell,
  onHeaderCell,
  contextMenu,
  classNames,
  styles,
}: RenderTableProps) {
  const { leafColumns, headerGroups, headerClassName, cellClassName } =
    useTableRenderGeometry(table)
  // tree 缩进计划：展开列工厂写入 meta.treeIndent 锚点 + 第一个数据列；depth>0 的行自动缩进。
  const indentPlan = getTableTreeIndentPlan(leafColumns)
  const topRows: any[] = (table as any).getTopRows?.() ?? []
  const centerRows: any[] = (table as any).getCenterRows?.() ?? []
  const bottomRows: any[] = (table as any).getBottomRows?.() ?? []
  const topBandRef = useRef<HTMLTableSectionElement>(null)
  const bottomBandRef = useRef<HTMLTableSectionElement>(null)
  const topOffsets = usePinnedRowOffsets(topBandRef, topRows.length)
  const bottomOffsets = usePinnedRowOffsets(bottomBandRef, bottomRows.length)
  const hasPinnedRows = topRows.length + bottomRows.length > 0
  const bodyRows: any[] = hasPinnedRows ? centerRows : table.getRowModel().rows

  const virtualOptions = typeof virtual === 'object' ? virtual : undefined
  const columnVirtualEnabled = Boolean(virtualOptions?.columns)
  const columnOverscan =
    typeof virtualOptions?.columns === 'object' ? virtualOptions.columns.overscan : undefined
  // 列宽：与 leafColumns 顺序一致；固定列始终渲染，直接并入窗口。
  const columnWidths = leafColumns.map((column: any) => column.getSize?.() ?? column.columnDef?.size ?? 150)
  const pinnedIndices = new Set<number>()
  leafColumns.forEach((column: any, index: number) => {
    if (column.getIsPinned?.()) pinnedIndices.add(index)
  })
  // 表头到 leaf 索引的映射：分组表头取它覆盖的第一个叶子列（列虚拟化示例只用扁平表头）。
  const headerColumnIndex = (header: any) => {
    const id = header.column?.id
    return leafColumns.findIndex((column: any) => column.id === id)
  }

  const renderRow = (
    row: any,
    index: number,
    rows: any[],
    pin: { offsets: number[]; position: 'top' | 'bottom' } | undefined,
    columnWindow: VirtualColumnWindow | undefined,
  ) =>
    renderTableRow({
      table,
      row,
      index,
      rows,
      pin,
      columnWindow,
      onRow,
      onCell,
      classNames,
      styles,
      indentPlan,
      cellClassName,
    })

  const renderRows = (
    rows: any[],
    pin: { offsets: number[]; position: 'top' | 'bottom' } | undefined,
    columnWindow: VirtualColumnWindow | undefined,
  ) => rows.map((row, index) => renderRow(row, index, rows, pin, columnWindow))

  const emptyRow = (columnWindow: VirtualColumnWindow | undefined) =>
    bodyRows.length === 0 && empty !== undefined ? (
      <TableRow>
        <TableCell colSpan={columnWindow?.virtualized ? undefined : leafColumns.length}>
          <div
            className={partClass('empty', tableEmptyClassName, classNames)}
            style={styles?.empty}
          >
            {empty}
          </div>
        </TableCell>
      </TableRow>
    ) : null

  const rootProps = {
    containerClassName: partClass('container', undefined, classNames),
    containerStyle: styles?.container,
    className: partClass('table', undefined, classNames),
    style: styles?.table,
    scroll,
    loading,
    border,
    striped,
    density,
    sticky,
    hoverable,
    onScroll,
    ref: rootRef,
  } as TableRootProps

  return (
    <TableRoot {...rootProps}>
      <TableColumnVirtualizer
        widths={columnWidths}
        enabled={columnVirtualEnabled}
        {...(columnOverscan === undefined ? {} : { overscan: columnOverscan })}
        {...(pinnedIndices.size > 0 ? { pinnedIndices } : {})}
      >
        {(columnWindow) => {
          const colWindow = columnWindow.virtualized ? columnWindow : undefined
          return (
            <>
              {caption === undefined ? null : (
                <TableCaption
                  className={partClass('caption', undefined, classNames)}
                  style={styles?.caption}
                >
                  {caption}
                </TableCaption>
              )}
              <TableColGroup columns={leafColumns} columnWindow={colWindow} />
              <TableHeaderRows
                {...({
                  table,
                  headerGroups,
                  headerClassName,
                  onHeaderCell,
                  onHeaderRow,
                  contextMenu,
                  classNames,
                  styles,
                  columnWindow: colWindow,
                  headerColumnIndex,
                } as any)}
              />
              {topRows.length > 0 ? (
                <TableBody
                  ref={topBandRef}
                  className={partClass('body', undefined, classNames)}
                  style={styles?.body}
                >
                  {renderRows(topRows, { offsets: topOffsets, position: 'top' }, colWindow)}
                </TableBody>
              ) : null}
              {virtual ? (
                emptyRow(colWindow) ?? (
                  <TableVirtualBody
                    items={bodyRows}
                    columnCount={leafColumns.length}
                    {...(virtualOptions?.estimateSize !== undefined
                      ? { estimateSize: virtualOptions.estimateSize }
                      : {})}
                    {...(virtualOptions?.overscan !== undefined
                      ? { overscan: virtualOptions.overscan }
                      : {})}
                    className={partClass('body', undefined, classNames)}
                    style={styles?.body}
                    getItemKey={(_, row: any) => row.id}
                  >
                    {(row: any, index: number) => renderRow(row, index, bodyRows, undefined, colWindow)}
                  </TableVirtualBody>
                )
              ) : (
                <TableBody className={partClass('body', undefined, classNames)} style={styles?.body}>
                  {emptyRow(colWindow) ?? renderRows(bodyRows, undefined, colWindow)}
                </TableBody>
              )}
              {bottomRows.length > 0 ? (
                <TableBody
                  ref={bottomBandRef}
                  className={partClass('body', undefined, classNames)}
                  style={styles?.body}
                >
                  {renderRows(bottomRows, { offsets: bottomOffsets, position: 'bottom' }, colWindow)}
                </TableBody>
              ) : null}
              {footer === undefined ? null : isFooterConfig(footer) ? (
                <TableFooter
                  sticky={Boolean(footerSticky)}
                  className={partClass('footer', undefined, classNames)}
                  style={styles?.footer}
                >
                  {footer.rows.map((cells, rowIndex) => (
                    <TableRow key={rowIndex} className={footer.className}>
                      {cells.map((cell, cellIndex) => (
                        <TableCell
                          key={cellIndex}
                          colSpan={cell.colSpan}
                          className={cn(
                            cell.align === 'end'
                              ? 'text-end font-semibold'
                              : cell.align === 'center'
                                ? 'text-center'
                                : undefined,
                            cell.className,
                          )}
                          style={cell.style}
                        >
                          {cell.content}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableFooter>
              ) : (
                <TableFooter
                  sticky={Boolean(footerSticky)}
                  className={partClass('footer', undefined, classNames)}
                  style={styles?.footer}
                >
                  {footer}
                </TableFooter>
              )}
            </>
          )
        }}
      </TableColumnVirtualizer>
    </TableRoot>
  )
}
