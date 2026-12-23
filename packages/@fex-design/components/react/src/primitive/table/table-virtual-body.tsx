import { useVirtualizer } from '@tanstack/react-virtual'
import { Fragment, useImperativeHandle, type ComponentProps, type ReactNode, type Ref } from 'react'
import { TableBody } from './table-body'
import { useTableScrollViewport } from './helpers/table-scroll-context'

/** 虚拟表体的命令式入口。虚拟化下不能直接改 `scrollTop`，必须走 virtualizer 才不会被下一帧纠正。 */
export interface TableVirtualBodyHandle {
  scrollToIndex: (
    index: number,
    options?: { align?: 'start' | 'center' | 'end' | 'auto'; behavior?: ScrollBehavior },
  ) => void
  /** 当前渲染的行区间（闭区间），排查「滚到底少一行」这类问题用。 */
  getVisibleRange: () => { start: number; end: number }
}

// `ref` 被命令式句柄占用，所以从原生属性里 omit 掉；`children` 是渲染函数而不是节点。
export interface TableVirtualBodyProps<TRow> extends Omit<
  ComponentProps<'tbody'>,
  'children' | 'ref'
> {
  /** 要虚拟化的行，通常直接传 `table.getRowModel().rows`。 */
  items: readonly TRow[]
  /** 渲染列数，用于上下占位行的 `colSpan`；传 `getTableOrderedLeafColumns(table).length`。 */
  columnCount: number
  /**
   * 单行高度，默认 40px（与 `td` 的 `h-10` 一致）。行高不统一时传函数按 index 返回，
   * 函数必须是纯计算：给不出真实高度时虚拟列表会错位，宁可把 `overscan` 调大一点。
   */
  estimateSize?: number | ((index: number) => number)
  /** 视口外预渲染的行数，默认 6。快速滚动时先看到占位再看到内容就是它太小。 */
  overscan?: number
  getItemKey?: (index: number, item: TRow) => string | number
  ref?: Ref<TableVirtualBodyHandle>
  children: (item: TRow, index: number) => ReactNode
}

/**
 * 行虚拟化表体：还是普通的 `<tbody>` + `<tr>`，只是只渲染可视区间内的行。
 *
 * 未渲染的行由上下两条占位行撑出高度（`aria-hidden`，无边框无内边距），所以
 * 滚动条长度、列宽对齐、表头吸附、pinned 单元格都仍然走原生的表格布局，不需要另一套渲染管线。
 * 必须放在 `TableRoot` / `TableViewport` 里：高度由它们的滚动视口决定，这里只负责画可视行。
 */
export function TableVirtualBody<TRow>({
  items,
  columnCount,
  estimateSize = 40,
  overscan = 6,
  getItemKey,
  ref,
  children,
  ...props
}: TableVirtualBodyProps<TRow>) {
  const shell = useTableScrollViewport()
  const scrollElement = shell?.element ?? null
  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => scrollElement,
    // 外壳挂载首帧还没交出视口时先不订阅；拿到元素后的那次渲染会重新挂上。
    enabled: Boolean(scrollElement),
    estimateSize: (index) =>
      typeof estimateSize === 'function' ? estimateSize(index) : estimateSize,
    getItemKey: (index) => {
      const item = items[index]
      return item === undefined ? index : (getItemKey?.(index, item) ?? index)
    },
    overscan,
  })
  const virtualItems = virtualizer.getVirtualItems()
  useImperativeHandle(
    ref,
    () => ({
      scrollToIndex: (index, options) =>
        virtualizer.scrollToIndex(
          index,
          options as Parameters<typeof virtualizer.scrollToIndex>[1],
        ),
      getVisibleRange: () => ({
        start: virtualItems[0]?.index ?? 0,
        end: virtualItems[virtualItems.length - 1]?.index ?? -1,
      }),
    }),
    [virtualizer, virtualItems],
  )
  const lastVirtualItem = virtualItems[virtualItems.length - 1]
  const paddingStart = virtualItems[0]?.start ?? 0
  const paddingEnd = lastVirtualItem
    ? Math.max(0, virtualizer.getTotalSize() - lastVirtualItem.end)
    : 0
  const colSpan = Math.max(1, columnCount)

  return (
    <TableBody {...props}>
      {shell ? (
        <>
          {paddingStart > 0 ? <VirtualSpacerRow colSpan={colSpan} height={paddingStart} /> : null}
          {virtualItems.map((virtualItem) => {
            const item = items[virtualItem.index]
            return item === undefined ? null : (
              <Fragment key={virtualItem.key}>{children(item, virtualItem.index)}</Fragment>
            )
          })}
          {paddingEnd > 0 ? <VirtualSpacerRow colSpan={colSpan} height={paddingEnd} /> : null}
        </>
      ) : (
        // 不在滚动外壳里就没有可视区间可言，退回全量渲染，而不是画一张空表。
        items.map((item, index) => (
          <Fragment key={getItemKey?.(index, item) ?? index}>{children(item, index)}</Fragment>
        ))
      )}
    </TableBody>
  )
}

/** 占位行只撑高度：单元格自身的高度、内边距、边框全部清零，否则会多算一行的高度。 */
function VirtualSpacerRow({ colSpan, height }: { colSpan: number; height: number }) {
  return (
    <tr aria-hidden="true">
      <td colSpan={colSpan} style={{ height, padding: 0, border: 0 }} />
    </tr>
  )
}
