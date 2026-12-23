import type { Snippet } from 'svelte'
import type { HTMLTableAttributes } from 'svelte/elements'
import type { TableDensity } from '@fex-design/core/table/density'

export interface TableLoadingProps {
  spinning?: boolean
  /** 覆盖层内容，默认是项目 `Spinner` + `label`。字符串直接渲染，snippet 自定义节点。 */
  content?: string | Snippet
  /** 默认加载文案，`content` 给了就不渲染。 */
  label?: string | Snippet
  class?: string | undefined
  style?: string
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

// `HTMLTableAttributes` 带废弃的 HTML `border?: number` 属性；下面的显示开关是 boolean，
// 按同样约定 omit 掉原生属性，而不是把类型放宽成联合。
export interface TableRootProps
  extends Omit<HTMLTableAttributes, 'border' | 'class' | 'children'> {
  class?: string | undefined | null
  children?: Snippet
  loading?: boolean | TableLoadingProps | undefined
  /**
   * 滚动外壳（容器 `div`）的 class。`class` 落在 `<table>` 上，需要覆盖
   * `--table-*` 变量或调整外框时用这个——变量只有写在容器或更外层，容器的圆角/边框才读得到。
   */
  containerClassName?: string | undefined
  /** 滚动外壳的内联 style，和 `containerClassName` 同一层，用于按计算结果写变量。 */
  containerStyle?: string | undefined
  /**
   * Scroll area sizing. Omit it to let content and container decide whether a
   * scrollbar is needed; pass `x` / `y` to force a horizontal extent or a capped height.
   */
  scroll?: TableScrollOptions | undefined
  /**
   * **页面级**吸顶：整页滚动时表头停在视口顶部（减去 `offsetHeader`）。
   * 开启后不再自建滚动视口（也不渲染 Scrollbar、`scroll.y` 无效），滚动交给外层页面。
   */
  sticky?: boolean | TableStickyOptions | undefined
  /** 密度预设，一次改行高与内边距。`md` 等于默认值。 */
  density?: TableDensity | undefined
  /** 行 hover 底色开关，默认 `true`。关掉后行不再变色，选中/展开态仍然生效。 */
  hoverable?: boolean | undefined
  /** 滚动位置变化。`top` / `left` 来自真正滚动的那一层视口，`max` 为可滚最大距离。 */
  onScroll?: ((position: { top: number; left: number; max: number }) => void) | undefined
  /** Draw a full cell grid: every cell gets an inline-end and bottom edge. */
  border?: boolean | undefined
  /** Alternate row background (even rows). */
  striped?: boolean | undefined
}
