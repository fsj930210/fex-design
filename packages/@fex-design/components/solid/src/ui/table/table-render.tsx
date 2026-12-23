/** 默认渲染管线：把 TanStack 的 header / cell 渲染成项目 Table 部件。
 * 从 primitive/table/examples/_table-render 迁移，算法、data-slot 与样式类保持完全一致；
 * UI 只在此处接入 classNames / styles 与可选的虚拟化，不复制或修改 Primitive 的行为。 */
import { For, Show, createSignal, type JSX } from 'solid-js'
import { tableEmptyClassName, tablePinnedBottomRowEdgeClassName, tablePinnedRowClassName, tablePinnedTopRowEdgeClassName } from '@fex-design/components-styles/table'
import { cn } from '@fex-design/utils'
import { getTableCellTreeIndentStyle, getTableTreeIndentPlan, toggleRowExpandByClick, type VirtualColumnWindow } from '@fex-design/core/table/use-table-options'
import { mergeStyle } from '@fex-design/solid/primitives/merge-style'
import { getTableColumnAlignClassName, getTableColumnEllipsis, getTableColumnEllipsisTitle, getTableColumnPinStyles, getTableVisibleCells, TableBody, TableCaption, TableCell, TableColumnVirtualizer, TableRoot, TableRow, TableVirtualBody } from '@fex-design/solid/primitive/table'
import type { TableCellAttrs, TableFooterConfig } from './table-types'
import { cellTitle, usePinnedRowOffsets } from './table-render-helpers'
import { useTableRenderGeometry } from './table-render-geometry'
import { TableColGroup } from './table-render-colgroup'
import { partClass, TableHeaderRows } from './table-render-header'
import { TableFooterSection } from './table-render-footer'
import type { RenderTableProps } from './table-render-types'

export type { RenderTableProps } from './table-render-types'

export function RenderTable(props: RenderTableProps) {
  const table = props.table as any
  const FlexRender = table.FlexRender
  const geometry = useTableRenderGeometry(() => props.table)
  // tree 缩进计划：展开列工厂写入 meta.treeIndent 锚点 + 第一个数据列；depth>0 的行自动缩进。
  const indentPlan = () => getTableTreeIndentPlan(geometry.leafColumns())

  const topRows = () => table.getTopRows?.() ?? []
  const centerRows = () => table.getCenterRows?.() ?? []
  const bottomRows = () => table.getBottomRows?.() ?? []
  const hasPinnedRows = () => topRows().length + bottomRows().length > 0
  const bodyRows = () => (hasPinnedRows() ? centerRows() : table.getRowModel().rows)

  const [topBand, setTopBand] = createSignal<HTMLTableSectionElement>()
  const [bottomBand, setBottomBand] = createSignal<HTMLTableSectionElement>()
  const topOffsets = usePinnedRowOffsets(topBand, () => topRows().length)
  const bottomOffsets = usePinnedRowOffsets(bottomBand, () => bottomRows().length)

  type PinInfo = { offsets: number[]; position: 'top' | 'bottom' }

  const visibleCells = (row: any, getColumnWindow: () => VirtualColumnWindow | undefined) => {
    const all = getTableVisibleCells(props.table, row).filter(
      (cell: any) => props.onCell?.(cell)?.hidden !== true,
    )
    const columnWindow = getColumnWindow()
    return columnWindow?.virtualized ? all.slice(columnWindow.start, columnWindow.end) : all
  }

  const renderCell = (cell: any) => {
    const cellExtra = (): TableCellAttrs => props.onCell?.(cell) ?? {}
    const cellSpan = () => cellExtra()
    const ellipsis = getTableColumnEllipsis(cell.column)
    // Solid 的 style() 对对象 key 直接走 setProperty，camelCase（paddingInlineStart）会被
    // 静默忽略，必须转 kebab-case。
    const indentStyle = () => {
      if (!indentPlan()?.columnIds.has(cell.column.id)) return undefined
      const indent = getTableCellTreeIndentStyle(cell.row, indentPlan()!)
      return indent ? { 'padding-inline-start': indent.paddingInlineStart } : undefined
    }
    const mergedStyle = () =>
      mergeStyle(
        getTableColumnPinStyles(cell.column),
        indentStyle(),
        props.styles?.cell,
        cellExtra().style,
      )
    return (
      <TableCell
        {...cellExtra()}
        colSpan={cellSpan()?.colSpan}
        rowSpan={cellSpan()?.rowSpan}
        ellipsis={ellipsis}
        title={ellipsis && getTableColumnEllipsisTitle(cell.column) ? cellTitle(cell) : undefined}
        style={mergedStyle()}
        class={cn(
          geometry.cellClassName(cell.column),
          getTableColumnAlignClassName(cell.column),
          props.classNames?.cell,
          cellExtra().class,
        )}
      >
        <FlexRender cell={cell} />
      </TableCell>
    )
  }

  const renderRow = (
    row: any,
    index: number,
    rows: any[],
    getColumnWindow: () => VirtualColumnWindow | undefined,
    pin?: PinInfo,
  ) => {
    const last = index === rows.length - 1
    // 回调放在 accessor 里，让 spread / class / style 在各自的响应式 effect 中读取。
    const rowExtra = (): JSX.HTMLAttributes<HTMLTableRowElement> =>
      props.onRow?.(row, index) ?? {}
    // expandRowByClick：行点击切换展开；用户 onRow 的 onClick 与它共存（显式 onClick 覆盖 spread，两者都调用）
    const expandByClick = () =>
      (props.table.options as Record<string, unknown>).expandRowByClick === true
    const handleRowClick = (event: { target: EventTarget | null }) => {
      rowExtra().onClick?.(event as never)
      toggleRowExpandByClick(props.table as { options: Record<string, unknown> }, row, event)
    }
    const pinStyle = (): JSX.CSSProperties | undefined =>
      pin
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
        : undefined
    return (
      <TableRow
        {...rowExtra()}
        onClick={
          rowExtra().onClick || expandByClick() ? handleRowClick : undefined
        }
        data-state={row.getIsSelected?.() ? 'selected' : undefined}
        data-pinned={row.getIsPinned?.() || undefined}
        class={cn(
          pin
            ? cn(
                tablePinnedRowClassName,
                pin.position === 'top'
                  ? cn(last && tablePinnedTopRowEdgeClassName)
                  : cn(index === 0 && tablePinnedBottomRowEdgeClassName),
              )
            : undefined,
          expandByClick() && row.getCanExpand?.() ? 'cursor-pointer' : undefined,
          props.classNames?.row,
          rowExtra().class,
        )}
        style={mergeStyle(pinStyle(), props.styles?.row, rowExtra().style)}
      >
        <Show when={getColumnWindow()?.leadingWidth}>
          {(width) => <TableCell aria-hidden="true" style={{ width: `${width()}px`, padding: 0 }} />}
        </Show>
        <For each={visibleCells(row, getColumnWindow)}>{(cell) => renderCell(cell)}</For>
        <Show when={getColumnWindow()?.trailingWidth}>
          {(width) => <TableCell aria-hidden="true" style={{ width: `${width()}px`, padding: 0 }} />}
        </Show>
      </TableRow>
    )
  }

  const emptyRow = () => {
    if (bodyRows().length !== 0 || props.empty === undefined) return null
    return (
      <TableRow>
        <TableCell colSpan={geometry.leafColumns().length}>
          <div
            class={partClass('empty', tableEmptyClassName, props.classNames)}
            style={props.styles?.empty}
          >
            {props.empty}
          </div>
        </TableCell>
      </TableRow>
    )
  }

  const renderBodyRows = (getColumnWindow: () => VirtualColumnWindow | undefined) => {
    const empty = emptyRow()
    if (empty) return empty
    return (
      <For each={bodyRows()}>
        {(row, index) => renderRow(row, index(), bodyRows(), getColumnWindow)}
      </For>
    )
  }

  const renderVirtualBody = (getColumnWindow: () => VirtualColumnWindow | undefined) => {
    const empty = emptyRow()
    if (empty) return empty
    const virtual = props.virtual
    const virtualOptions = typeof virtual === 'object' ? virtual : undefined
    const estimateSize = virtualOptions?.estimateSize
    const overscan = virtualOptions?.overscan
    return (
      <TableVirtualBody
        items={bodyRows()}
        columnCount={geometry.leafColumns().length}
        {...(estimateSize !== undefined ? { estimateSize } : {})}
        {...(overscan !== undefined ? { overscan } : {})}
        class={partClass('body', undefined, props.classNames)}
        style={props.styles?.body}
        getItemKey={(_, row: any) => row.id}
      >
        {(row: any, index: number) => renderRow(row, index, bodyRows(), getColumnWindow)}
      </TableVirtualBody>
    )
  }

  const renderContent = (getWindow: () => VirtualColumnWindow) => {
    const getColumnWindow = () => (getWindow().virtualized ? getWindow() : undefined)
    const columnWindow = () => getColumnWindow()
    const headerColumnIndex = (header: any) =>
      geometry.leafColumns().findIndex((column: any) => column.id === header.column?.id)
    return (
      <>
        <Show when={props.caption !== undefined}>
          <TableCaption
            class={partClass('caption', undefined, props.classNames)}
            style={props.styles?.caption}
          >
            {props.caption}
          </TableCaption>
        </Show>
        <TableColGroup columns={geometry.leafColumns()} columnWindow={columnWindow()} />
        <TableHeaderRows
          table={table}
          headerGroups={geometry.headerGroups()}
          headerClassName={geometry.headerClassName}
          onHeaderCell={props.onHeaderCell}
          onHeaderRow={props.onHeaderRow}
          contextMenu={props.contextMenu}
          classNames={props.classNames}
          styles={props.styles}
          columnWindow={columnWindow()}
          headerColumnIndex={headerColumnIndex}
        />
        <Show when={topRows().length > 0}>
          <TableBody
            ref={(element) => setTopBand(element)}
            class={partClass('body', undefined, props.classNames)}
            style={props.styles?.body}
          >
            <For each={topRows()}>
              {(row, index) =>
                renderRow(row, index(), topRows(), getColumnWindow, {
                  offsets: topOffsets(),
                  position: 'top',
                })
              }
            </For>
          </TableBody>
        </Show>
        <Show
          when={props.virtual}
          fallback={
            <TableBody
              class={partClass('body', undefined, props.classNames)}
              style={props.styles?.body}
            >
              {renderBodyRows(getColumnWindow)}
            </TableBody>
          }
        >
          {renderVirtualBody(getColumnWindow)}
        </Show>
        <Show when={bottomRows().length > 0}>
          <TableBody
            ref={(element) => setBottomBand(element)}
            class={partClass('body', undefined, props.classNames)}
            style={props.styles?.body}
          >
            <For each={bottomRows()}>
              {(row, index) =>
                renderRow(row, index(), bottomRows(), getColumnWindow, {
                  offsets: bottomOffsets(),
                  position: 'bottom',
                })
              }
            </For>
          </TableBody>
        </Show>
        <Show when={props.footer !== undefined}>
          <TableFooterSection
            footer={props.footer as JSX.Element | TableFooterConfig}
            footerSticky={props.footerSticky}
            classNames={props.classNames}
            styles={props.styles}
          />
        </Show>
      </>
    )
  }

  return (
    <TableRoot
      containerClassName={partClass('container', undefined, props.classNames)}
      containerStyle={props.styles?.container}
      class={partClass('table', undefined, props.classNames)}
      style={props.styles?.table}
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
      <TableColumnVirtualizer
        widths={geometry.leafColumns().map(
          (column: any) => column.getSize?.() ?? column.columnDef?.size ?? 150,
        )}
        enabled={Boolean(typeof props.virtual === 'object' && props.virtual?.columns)}
        {...(typeof props.virtual === 'object' && typeof props.virtual.columns === 'object'
          ? { overscan: props.virtual.columns.overscan }
          : {})}
        pinnedIndices={(() => {
          const indices = new Set<number>()
          geometry.leafColumns().forEach((column: any, index: number) => {
            if (column.getIsPinned?.()) indices.add(index)
          })
          return indices
        })()}
      >
        {renderContent}
      </TableColumnVirtualizer>
    </TableRoot>
  )
}
