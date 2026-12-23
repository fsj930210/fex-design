/** 公共表格渲染：把 TanStack 的 header / cell 渲染成项目 Table 部件，含 pinned、分组表头、
 *  pinned 行和空态行。示例只负责数据与列定义，不重复这套 DOM。 */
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
import { mergeStyle } from '@fex-design/solid/primitives/merge-style'
import { For, Show, createMemo, createSignal, type JSX } from 'solid-js'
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
} from '@fex-design/solid/primitive/table'
import { TableColGroup } from './_table-col-group'
import { cellTitle, headerTitle, usePinnedRowOffsets } from './_table-render-helpers'

type ExtraProps = Record<string, any>

export interface RenderTableProps {
  table: any
  scroll?: TableScrollOptions | undefined
  loading?: TableRootProps['loading']
  /** 空态内容。给了就在 body 里渲染一行跨所有列的单元格，没给就不插入任何行。 */
  empty?: JSX.Element | undefined
  /** 透传到 `TableRoot.containerClassName`，用于在容器上覆盖 CSS 变量。 */
  className?: string | undefined
  /** 完整网格；透传 `TableRoot.border`。 */
  border?: boolean | undefined
  /** 斑马纹；透传 `TableRoot.striped`。 */
  striped?: boolean | undefined
  /** 密度预设；透传 `TableRoot.density`。 */
  density?: TableRootProps['density']
  /** 页面级吸顶；透传 `TableRoot.sticky`。 */
  sticky?: TableRootProps['sticky']
  /** 行 hover 开关；透传 `TableRoot.hoverable`。 */
  hoverable?: boolean | undefined
  onScroll?: TableRootProps['onScroll']
  /** 命令式滚动句柄；透传 `TableRoot` 的 `ref`。 */
  ref?: TableRootProps['ref']
  /** 合计行内容（跨列/固定列由调用方拼），渲染在 `TableFooter` 里。 */
  footer?: JSX.Element | undefined
  /** 合计行吸底；透传 `TableFooter.sticky`。 */
  footerSticky?: boolean | undefined
  /** 额外属性（含 ref / onPointerDown / style）会与 pinned 样式合并。 */
  getHeaderProps?: ((header: any) => ExtraProps | undefined) | undefined
  getCellProps?: ((cell: any) => ExtraProps | undefined) | undefined
  getRowProps?: ((row: any) => ExtraProps | undefined) | undefined
  /** 包装整个表头单元：回传 `renderHead(extra)`，extra 会展开到 TableHead 上（右键菜单等）。 */
  wrapHeader?:
    | ((header: any, renderHead: (extra?: ExtraProps) => JSX.Element) => JSX.Element)
    | undefined
}

export function RenderTable(props: RenderTableProps) {
  const table = props.table
  const FlexRender = table.FlexRender
  const leafColumns = () => getTableOrderedLeafColumns(table)
  const startLeafColumns = () => table.getStartVisibleLeafColumns?.() ?? []
  const centerLeafColumns = () => table.getCenterVisibleLeafColumns?.() ?? []
  const endLeafColumns = () => table.getEndVisibleLeafColumns?.() ?? []
  const startEdgeId = () => startLeafColumns()[startLeafColumns().length - 1]?.id
  const endEdgeId = () => endLeafColumns()[0]?.id
  // Both seams are the *end* edge of a cell: the last pinned-start column, and the last centre column
  // (which only borders a seam when something is pinned to the end). Whatever cell ends there drops
  // its separator, because the edge band already draws the seam.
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
  // TanStack builds header groups per pin region, so a group whose leaves live in different regions
  // splits into one cell per region. Rendering the three regions row by row keeps every cell's
  // colSpan inside a single region, which is what makes a grouped header pinnable at all.
  const headerGroups = () => {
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
  }
  // Row pinning renders as three <tbody> bands, and each pinned <tr> is sticky on its own. Sticking
  // the row group instead lets Blink repaint scrolling rows over the band. Rows have no fixed
  // height, so the sticky offsets are measured: every row's own height pushes the next row down.
  const topRows = () => table.getTopRows?.() ?? []
  const centerRows = () => table.getCenterRows?.() ?? []
  const bottomRows = () => table.getBottomRows?.() ?? []
  const [topBand, setTopBand] = createSignal<HTMLTableSectionElement | undefined>()
  const [bottomBand, setBottomBand] = createSignal<HTMLTableSectionElement | undefined>()
  const topOffsets = usePinnedRowOffsets(topBand, () => topRows().length)
  const bottomOffsets = usePinnedRowOffsets(bottomBand, () => bottomRows().length)
  const hasPinnedRows = () => topRows().length + bottomRows().length > 0
  const bodyRows = () => (hasPinnedRows() ? centerRows() : getRowModelRows())

  const getRowModelRows = createMemo(() => table.getRowModel().rows)

  const renderCell = (cell: any) => {
    // 回调放在 accessor 里，让 spread / class / style 在各自的响应式 effect 中读取。
    const cellExtra = (): ExtraProps => props.getCellProps?.(cell) ?? {}
    const ellipsis = getTableColumnEllipsis(cell.column)
    return (
      <TableCell
        {...cellExtra()}
        ellipsis={ellipsis}
        title={ellipsis && getTableColumnEllipsisTitle(cell.column) ? cellTitle(cell) : undefined}
        style={mergeStyle(getTableColumnPinStyles(cell.column), cellExtra().style)}
        class={cn(
          cellClassName(cell.column),
          getTableColumnAlignClassName(cell.column),
          cellExtra().class,
        )}
      >
        <FlexRender cell={cell} />
      </TableCell>
    )
  }

  const renderRows = (
    rows: () => any[],
    pin?: { offsets: () => number[]; position: 'top' | 'bottom' },
  ) => (
    <For each={rows()}>
      {(row, index) => {
        const rowExtra = (): ExtraProps => props.getRowProps?.(row) ?? {}
        const last = () => index() === rows().length - 1
        const pinStyle = (): JSX.CSSProperties | undefined =>
          pin
            ? {
                top:
                  pin.position === 'top'
                    ? `calc(var(--table-header-height, 0px) + ${pin.offsets()[index()] ?? 0}px)`
                    : undefined,
                bottom:
                  pin.position === 'bottom'
                    ? `${pin.offsets()[rows().length - 1 - index()] ?? 0}px`
                    : undefined,
              }
            : undefined
        return (
          <TableRow
            {...rowExtra()}
            data-state={row.getIsSelected?.() ? 'selected' : undefined}
            data-pinned={row.getIsPinned?.() || undefined}
            class={cn(
              pin
                ? cn(
                    tablePinnedRowClassName,
                    pin.position === 'top'
                      ? last() && tablePinnedTopRowEdgeClassName
                      : index() === 0 && tablePinnedBottomRowEdgeClassName,
                  )
                : undefined,
              rowExtra().class,
            )}
            style={mergeStyle(pinStyle(), rowExtra().style)}
          >
            <For each={getTableVisibleCells(table, row)}>{(cell: any) => renderCell(cell)}</For>
          </TableRow>
        )
      }}
    </For>
  )

  const renderHead = (header: any, extra?: ExtraProps) => {
    const headerExtra = (): ExtraProps => ({
      ...(props.getHeaderProps?.(header) ?? {}),
      ...(extra ?? {}),
    })
    const ellipsis = getTableColumnEllipsis(header.column)
    return (
      <TableHead
        {...headerExtra()}
        colSpan={header.colSpan}
        ellipsis={ellipsis}
        title={
          ellipsis && getTableColumnEllipsisTitle(header.column) ? headerTitle(header) : undefined
        }
        style={mergeStyle(getTableHeaderPinStyles(header), headerExtra().style)}
        class={cn(
          headerClassName(header),
          getTableColumnAlignClassName(header.column),
          headerExtra().class,
        )}
      >
        <Show when={!header.isPlaceholder}>
          <FlexRender header={header} />
          <TableColumnResizeHandle header={header} />
        </Show>
      </TableHead>
    )
  }

  const emptyRow = () => (
    <TableRow>
      <TableCell colSpan={leafColumns().length}>
        <div class={tableEmptyClassName}>{props.empty}</div>
      </TableCell>
    </TableRow>
  )

  return (
    <TableRoot
      containerClassName={props.className}
      scroll={props.scroll}
      loading={props.loading}
      border={props.border}
      striped={props.striped}
      density={props.density}
      sticky={props.sticky}
      hoverable={props.hoverable}
      onScroll={props.onScroll}
      ref={props.ref}
    >
      <TableColGroup columns={leafColumns()} />
      <TableHeader>
        <For each={headerGroups()}>
          {(group) => (
            <TableRow>
              <For each={group.headers}>
                {(header: any) =>
                  props.wrapHeader
                    ? props.wrapHeader(header, (extra) => renderHead(header, extra))
                    : renderHead(header)
                }
              </For>
            </TableRow>
          )}
        </For>
      </TableHeader>
      <Show when={topRows().length > 0}>
        <TableBody ref={(element) => setTopBand(element)}>
          {renderRows(topRows, { offsets: topOffsets, position: 'top' })}
        </TableBody>
      </Show>
      <TableBody>
        <Show
          when={bodyRows().length === 0 && props.empty !== undefined}
          fallback={renderRows(bodyRows)}
        >
          {emptyRow()}
        </Show>
      </TableBody>
      <Show when={bottomRows().length > 0}>
        <TableBody ref={(element) => setBottomBand(element)}>
          {renderRows(bottomRows, { offsets: bottomOffsets, position: 'bottom' })}
        </TableBody>
      </Show>
      <Show when={props.footer !== undefined}>
        <TableFooter sticky={Boolean(props.footerSticky)}>{props.footer}</TableFooter>
      </Show>
    </TableRoot>
  )
}
