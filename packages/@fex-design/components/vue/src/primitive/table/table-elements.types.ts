import type { HTMLAttributes, StyleValue, TableHTMLAttributes, TdHTMLAttributes, ThHTMLAttributes } from 'vue'
import type { TableDensity } from '@fex-design/core/table/density'
import type { TableColumnAlign } from './helpers/table-align'

/** 原生 `<table>` 属性；`border` 由 `TableRoot` 的显示开关占用，原生属性不使用。 */
export type TableProps = TableHTMLAttributes

export type TableHeaderProps = HTMLAttributes
export type TableBodyProps = HTMLAttributes
export type TableRowProps = HTMLAttributes
export type TableCaptionProps = HTMLAttributes

export interface TableFooterProps extends HTMLAttributes {
  /**
   * 合计行吸底：滚动时表尾停在滚动区底部（antd `Summary.fixed` 的等价物）。
   * 需要滚动容器有确定高度，也就是 `TableRoot scroll.y` 或页面级的 `sticky`。
   */
  sticky?: boolean
}

export interface TableHeadEllipsisOptions {
  /** 纯文本自动补 `title`，默认 `true`；`false` 时只截断。 */
  title?: boolean
}

export interface TableHeadProps extends Omit<ThHTMLAttributes, 'align'> {
  /**
   * 表头文字超出列宽时省略。截断放在内层 `span` 上，而不是给 `th` 加 `overflow: hidden`——
   * 后者会把 pinned 列的边缘阴影带一起裁掉。
   */
  ellipsis?: boolean | TableHeadEllipsisOptions
  /** 水平对齐，等价于列上的 `meta.align`；分组表头默认继承单元格的 `text-start`。 */
  align?: TableColumnAlign
}

export interface TableCellProps extends Omit<TdHTMLAttributes, 'align'> {
  /**
   * 内容超出列宽时省略为 `…`（需要 `table-fixed` 和确定的列宽，见 `TableColGroup`）。
   * 纯文本内容自动补 `title`，hover 给出完整值；传 `{ title: false }` 只截断，
   * 复杂内容的完整值自己用 Tooltip 之类的部件给。
   */
  ellipsis?: boolean | TableHeadEllipsisOptions
  /** 水平对齐，等价于列上的 `meta.align`。整列对齐用 meta，单格特例才用这个。 */
  align?: TableColumnAlign
}

export interface TableLoadingProps {
  spinning?: boolean
  /** 覆盖层内容，默认是项目 `Spinner` + `label`。 */
  content?: import('vue').VNodeChild
  /** 默认加载文案，`content` 给了就不渲染。 */
  label?: import('vue').VNodeChild
  className?: string
  style?: StyleValue
}

export interface TableScrollOptions {
  /**
   * Table content min-width. `number` is treated as px, `string` is written as-is,
   * `true` keeps the natural column width (browser default layout).
   * This is only a width floor (`min-width`), not a command to show a scrollbar: horizontal
   * scrolling still needs the content to be wider than the container, so the value has to
   * exceed the container width (or the columns have to be wider than it on their own).
   */
  x?: number | string | true
  /**
   * Max height of the scroll area. Once the rows exceed it the body scrolls and the
   * header sticks. `number` is treated as px, `string` is written as-is.
   */
  y?: number | string
}

export interface TableStickyOptions {
  /**
   * 页面顶部固定区（app header、tab 栏）的高度，表头停在它下面。`number` 视为 px。
   * 不传时按 `0` 处理。
   */
  offsetHeader?: number | string
  /** 页面底部固定区的高度，吸底表尾停在它上面（`TableFooter sticky`）。`number` 视为 px。 */
  offsetScroll?: number | string
}

/** `TableRoot` 的命令式句柄：只暴露滚动能力（selection/sort/filter 由持有 table 实例的 UI 层提供）。 */
export interface TableRootHandle {
  scrollTo(options: { top?: number; left?: number; behavior?: ScrollBehavior }): void
}

export interface TableRootProps extends TableProps {
  loading?: boolean | TableLoadingProps
  /**
   * 滚动外壳（容器 `div`）的 class。`className` 落在 `<table>` 上，需要覆盖
   * `--table-*` 变量或调整外框时用这个——变量只有写在容器或更外层，容器的圆角/边框才读得到。
   */
  containerClassName?: string
  /** 滚动外壳的内联 style，和 `containerClassName` 同一层，用于按计算结果写变量。 */
  containerStyle?: StyleValue
  /**
   * Scroll area sizing. Omit it to let content and container decide whether a
   * scrollbar is needed; pass `x` / `y` to force a horizontal extent or a capped height.
   */
  scroll?: TableScrollOptions
  /**
   * **页面级**吸顶：整页滚动时表头停在视口顶部（减去 `offsetHeader`）。
   *
   * 它和 `scroll.y` 是两条互斥路线：CSS 里 `overflow-x: auto` 的祖先一定会把 `overflow-y`
   * 也算成滚动容器，表头就只会相对那个容器吸顶。所以开 `sticky` 时表格不再自建滚动视口
   * （也不渲染 Scrollbar、`scroll.y` 无效），滚动交给外层页面或调用方自己的滚动容器。
   */
  sticky?: boolean | TableStickyOptions
  /** 密度预设，一次改行高与内边距。`md` 等于默认值。 */
  density?: TableDensity
  /** 行 hover 底色开关，默认 `true`。关掉后行不再变色，选中/展开态仍然生效。 */
  hoverable?: boolean
  /** 滚动位置变化。`top` / `left` 来自真正滚动的那一层视口，`max` 为可滚最大距离。 */
  onScroll?: (position: { top: number; left: number; max: number }) => void
  /** Draw a full cell grid: every cell gets an inline-end and bottom edge. */
  border?: boolean
  /** Alternate row background (even rows). */
  striped?: boolean
}

export interface TableViewportProps extends HTMLAttributes {
  height?: string | number
  overflowX?: 'auto' | 'hidden'
  overflowY?: 'auto' | 'hidden'
}

/** 虚拟表体的命令式入口。虚拟化下不能直接改 `scrollTop`，必须走 virtualizer 才不会被下一帧纠正。 */
export interface TableVirtualBodyHandle {
  scrollToIndex: (
    index: number,
    options?: { align?: 'start' | 'center' | 'end' | 'auto'; behavior?: ScrollBehavior },
  ) => void
  /** 当前渲染的行区间（闭区间），排查「滚到底少一行」这类问题用。 */
  getVisibleRange: () => { start: number; end: number }
}

export type TableVirtualBodiesProps<TRow> = {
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
}

/** @internal 模板里给泛型 SFC 用的 props 别名。 */
export type TableVirtualBodyProps<TRow> = TableVirtualBodiesProps<TRow>
