import { createVirtualizer } from '@tanstack/solid-virtual'
import { createEffect, For, on, Show, splitProps, type JSX } from 'solid-js'
import { TableBody, type TableBodyProps } from './table-body'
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
  TableBodyProps,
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
  ref?: (handle: TableVirtualBodyHandle) => void
  children: (item: TRow, index: number) => JSX.Element
}

/**
 * 行虚拟化表体：还是普通的 `<tbody>` + `<tr>`，只是只渲染可视区间内的行。
 *
 * 未渲染的行由上下两条占位行撑出高度（`aria-hidden`，无边框无内边距），所以
 * 滚动条长度、列宽对齐、表头吸附、pinned 单元格都仍然走原生的表格布局，不需要另一套渲染管线。
 * 必须放在 `TableRoot` / `TableViewport` 里：高度由它们的滚动视口决定，这里只负责画可视行。
 */
export function TableVirtualBody<TRow>(props: TableVirtualBodyProps<TRow>) {
  const [local, rest] = splitProps(props, [
    'items',
    'columnCount',
    'estimateSize',
    'overscan',
    'getItemKey',
    'ref',
    'children',
  ])
  const shell = useTableScrollViewport()
  const scrollElement = () => shell?.element ?? null
  const virtualizer = createVirtualizer<HTMLDivElement, HTMLTableRowElement>({
    get count() {
      return local.items.length
    },
    getScrollElement: () => scrollElement(),
    // 外壳挂载首帧还没交出视口时先不订阅；拿到元素后 `scrollElement()` 变化会重新挂上。
    get enabled() {
      return Boolean(scrollElement())
    },
    estimateSize: (index) => {
      const estimate = local.estimateSize
      return typeof estimate === 'function' ? estimate(index) : (estimate ?? 40)
    },
    getItemKey: (index) => {
      const item = local.items[index]
      return item === undefined ? index : (local.getItemKey?.(index, item) ?? index)
    },
    get overscan() {
      return local.overscan ?? 6
    },
  })
  local.ref?.({
    scrollToIndex: (index, options) => virtualizer.scrollToIndex(index, options),
    getVisibleRange: () => {
      const virtualItems = virtualizer.getVirtualItems()
      return {
        start: virtualItems[0]?.index ?? 0,
        end: virtualItems[virtualItems.length - 1]?.index ?? -1,
      }
    },
  })
  const paddingStart = () => virtualizer.getVirtualItems()[0]?.start ?? 0
  const paddingEnd = () => {
    const virtualItems = virtualizer.getVirtualItems()
    const last = virtualItems[virtualItems.length - 1]
    return last ? Math.max(0, virtualizer.getTotalSize() - last.end) : 0
  }
  // 视口元素是 TableRoot 挂载后才通过 ref 发布的。solid-virtual 内部的 createComputed
  // 用 mergeProps 包 options，getScrollElement 是函数、不会追踪函数内部读到的 signal，
  // 所以首帧 scrollElement() 为 null 时订阅的 rect 永远是 0×0。这里显式在元素就绪后
  // 重新 setOptions 并 _willUpdate，让 virtual-core 真正 observe 视口的 rect/offset。
  createEffect(on(scrollElement, (element) => {
    if (!element) return
    const current = (virtualizer as any).options as Record<string, unknown>
    virtualizer.setOptions({
      ...current,
      getScrollElement: () => element,
      enabled: true,
    } as Parameters<typeof virtualizer.setOptions>[0])
    // virtual-core 只在 `scrollElement` 引用变化时重新 observe rect/offset。首帧
    // getScrollElement 返回 null，之后元素就绪时引用从 null→元素本应触发重挂，但
    // solid-virtual 的适配层首帧用 mergeProps 固定了旧 options，_willUpdate 读到的
    // 已是同一个元素、跳过订阅，scrollRect 永远 0×0、virtualItems 恒空。这里显式
    // cleanup 并清空 scrollElement 再 _willUpdate，强制重新挂上视口观察。
    ;(virtualizer as any).cleanup()
    ;(virtualizer as any).scrollElement = null
    virtualizer._willUpdate()
  }, { defer: false }))
  const colSpan = () => Math.max(1, local.columnCount)

  return (
    <TableBody {...rest}>
      <Show
        when={scrollElement()}
        fallback={
          // 视口还没挂载时先全量渲染：既避免画出一张空表，也让视口被真实行撑到
          // scroll.y 指定的高度。virtualizer 拿到有效 rect 后（scrollElement 变化触发
          // 重新订阅）才切到虚拟分支，否则 0 行 → 视口只有表头高 → 永远算不出可视区。
          <For each={local.items}>{(item, index) => local.children(item, index())}</For>
        }
      >
        <Show when={paddingStart() > 0}>
          <VirtualSpacerRow colSpan={colSpan()} height={paddingStart()} />
        </Show>
        <For each={virtualizer.getVirtualItems()}>
          {(virtualItem) => (
            <Show when={local.items[virtualItem.index] as TRow | undefined}>
              {(item) => local.children(item(), virtualItem.index)}
            </Show>
          )}
        </For>
        <Show when={paddingEnd() > 0}>
          <VirtualSpacerRow colSpan={colSpan()} height={paddingEnd()} />
        </Show>
      </Show>
    </TableBody>
  )
}

/** 占位行只撑高度：单元格自身的高度、内边距、边框全部清零，否则会多算一行的高度。 */
function VirtualSpacerRow(props: { colSpan: number; height: number }) {
  return (
    <tr aria-hidden="true">
      <td colSpan={props.colSpan} style={{ height: `${props.height}px`, padding: 0, border: 0 }} />
    </tr>
  )
}
