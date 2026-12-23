import type { Snippet } from 'svelte'
import type {
  HTMLAttributes,
  HTMLTableAttributes,
  HTMLTdAttributes,
  HTMLThAttributes,
} from 'svelte/elements'
import type { TableColumnAlign } from './helpers/table-align'

type ClassProp = { class?: string | undefined | null }
type WithChildren<T> = Omit<T, 'class' | 'children'> & ClassProp & { children?: Snippet }

export type TableProps = HTMLTableAttributes
export type TableHeaderProps = WithChildren<HTMLAttributes<HTMLTableSectionElement>>
export type TableBodyProps = WithChildren<HTMLAttributes<HTMLTableSectionElement>> & {
  /** Svelte 绑定口：tbody DOM 元素（供渲染管线测量固定行偏移）。 */
  ref?: HTMLTableSectionElement | null
}

export interface TableFooterProps
  extends Omit<HTMLAttributes<HTMLTableSectionElement>, 'class' | 'children'>,
    ClassProp {
  /**
   * 合计行吸底：滚动时表尾停在滚动区底部（antd `Summary.fixed` 的等价物）。
   * 需要滚动容器有确定高度，也就是 `TableRoot scroll.y` 或页面级的 `sticky`。
   */
  sticky?: boolean
  children?: Snippet
}

export type TableRowProps = WithChildren<HTMLAttributes<HTMLTableRowElement>>
export type TableCaptionProps = WithChildren<HTMLAttributes<HTMLElement>>

export interface TableHeadProps extends Omit<HTMLThAttributes, 'align' | 'class' | 'children'> {
  /**
   * 表头文字超出列宽时省略。截断放在内层 `span` 上，而不是给 `th` 加 `overflow: hidden`——
   * 后者会把 pinned 列的边缘阴影带一起裁掉。
   */
  ellipsis?: boolean | { title?: boolean }
  /** 水平对齐，等价于列上的 `meta.align`；分组表头默认继承单元格的 `text-start`。 */
  align?: TableColumnAlign
  /**
   * 省略态自动补 `title` 用的纯文本。Svelte 的 children 是 snippet，无法像 ReactNode 一样
   * 在运行时读回字符串；传 `text` 即可得到与 React 相同的 `title` 行为。
   */
  text?: string | number
  /** Svelte 绑定口：把外部 action（如右键菜单触发器）挂到内层 `th` 上。 */
  elementAction?: ((node: HTMLElement) => { destroy: () => void } | void) | undefined
  class?: string | undefined | null
  children?: Snippet
}

export interface TableCellProps extends Omit<HTMLTdAttributes, 'align' | 'class' | 'children'> {
  /**
   * 内容超出列宽时省略为 `…`（需要 `table-fixed` 和确定的列宽，见 `TableColGroup`）。
   * 纯文本内容自动补 `title`，hover 给出完整值；传 `{ title: false }` 只截断，
   * 复杂内容的完整值自己用 Tooltip 之类的部件给。
   */
  ellipsis?: boolean | { title?: boolean }
  /** 水平对齐，等价于列上的 `meta.align`。整列对齐用 meta，单格特例才用这个。 */
  align?: TableColumnAlign
  /** 省略态自动补 `title` 用的纯文本（Svelte children 是 snippet，无法运行时读取文本）。 */
  text?: string | number
  class?: string | undefined | null
  children?: Snippet
}
