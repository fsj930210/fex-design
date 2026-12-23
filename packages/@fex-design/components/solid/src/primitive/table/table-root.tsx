import type { TableDensity } from '@fex-design/core/table/density'
import { getTableDensityVariables } from '@fex-design/core/table/density'
import {
  tableBorderedClassName,
  tableClassName,
  tableContainerClassName,
  tableLoadingClassName,
  tableStripedClassName,
} from '@fex-design/components-styles/table'
import { cn } from '@fex-design/utils'
import { createMemo, createSignal, Show, splitProps, type JSX } from 'solid-js'
import {
  ScrollbarBar,
  ScrollbarCorner,
  ScrollbarRoot,
  ScrollbarThumb,
  ScrollbarTrack,
  ScrollbarViewport,
} from '../scrollbar'
import { Spinner, SpinnerText } from '../spinner'
import { mergeStyle } from '../../primitives/merge-style'
import {
  TableScrollContext,
  type TableScrollContextValue,
  type TableScrollToOptions,
} from './helpers/table-scroll-context'
import { tableHeaderHeightProperty, useTableHeaderOffset } from './helpers/use-table-header-offset'

export type TableProps = JSX.HTMLAttributes<HTMLTableElement>

/** `TableRoot` 的命令式句柄：只暴露滚动能力（selection/sort/filter 由持有 table 实例的 UI 层提供）。 */
export interface TableRootHandle {
  scrollTo(options: TableScrollToOptions): void
}

export interface TableLoadingProps {
  spinning?: boolean
  /** 覆盖层内容，默认是项目 `Spinner` + `label`。 */
  content?: JSX.Element
  /** 默认加载文案，`content` 给了就不渲染。 */
  label?: JSX.Element
  className?: string
  style?: JSX.CSSProperties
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

// `JSX.HTMLAttributes<'table'>` 带原生 HTML `border?: string`，而下面的显示开关是布尔值，
// 所以 omit 原生属性而不是把类型放宽成联合。
export interface TableRootProps extends Omit<TableProps, 'border'> {
  loading?: boolean | TableLoadingProps | undefined
  /**
   * 滚动外壳（容器 `div`）的 class。`class` 落在 `<table>` 上，需要覆盖
   * `--table-*` 变量或调整外框时用这个——变量只有写在容器或更外层，容器的圆角/边框才读得到。
   */
  containerClassName?: string | undefined
  /** 滚动外壳的内联 style，和 `containerClassName` 同一层，用于按计算结果写变量。 */
  containerStyle?: JSX.CSSProperties | undefined
  /**
   * Scroll area sizing. Omit it to let content and container decide whether a
   * scrollbar is needed; pass `x` / `y` to force a horizontal extent or a capped height.
   */
  scroll?: TableScrollOptions | undefined
  /**
   * **页面级**吸顶：整页滚动时表头停在视口顶部（减去 `offsetHeader`）。
   *
   * 它和 `scroll.y` 是两条互斥路线：CSS 里 `overflow-x: auto` 的祖先一定会把 `overflow-y`
   * 也算成滚动容器，表头就只会相对那个容器吸顶。所以开 `sticky` 时表格不再自建滚动视口
   * （也不渲染 Scrollbar、`scroll.y` 无效），滚动交给外层页面或调用方自己的滚动容器。
   */
  sticky?: boolean | TableStickyOptions | undefined
  /** 密度预设，一次改行高与内边距。`md` 等于默认值。 */
  density?: TableDensity | undefined
  /** 行 hover 底色开关，默认 `true`。关掉后行不再变色，选中/展开态仍然生效。 */
  hoverable?: boolean | undefined
  /** 滚动位置变化。`top` / `left` 来自真正滚动的那一层视口，`max` 为可滚最大距离。 */
  onScroll?: ((position: { top: number; left: number; max: number }) => void) | undefined
  /** 命令式句柄（创建时回调一次）：页面级 `sticky` 下无自建视口，`scrollTo` 为空操作。 */
  ref?: ((handle: TableRootHandle) => void) | undefined
  /** Draw a full cell grid: every cell gets an inline-end and bottom edge. */
  border?: boolean | undefined
  /** Alternate row background (even rows). */
  striped?: boolean | undefined
}

const toCssSize = (value: number | string | undefined): string | undefined =>
  typeof value === 'number' ? `${value}px` : value

export function TableRoot(props: TableRootProps) {
  const [local, rest] = splitProps(props, [
    'class',
    'containerClassName',
    'containerStyle',
    'style',
    'loading',
    'scroll',
    'sticky',
    'density',
    'hoverable',
    'onScroll',
    'ref',
    'border',
    'striped',
    'children',
  ])
  const loadingProps = () => (typeof local.loading === 'object' ? local.loading : undefined)
  const isLoading = () => {
    const loading = local.loading
    return typeof loading === 'object' ? loading.spinning !== false : Boolean(loading)
  }
  const stickyOptions = () => (typeof local.sticky === 'object' ? local.sticky : undefined)
  const isSticky = () => Boolean(local.sticky)
  const minWidth = () => (local.scroll?.x === true ? undefined : toCssSize(local.scroll?.x))
  const maxHeight = () => toCssSize(local.scroll?.y)
  const scrollRootRef = useTableHeaderOffset<HTMLDivElement>()
  // The viewport is the element that actually scrolls; scroll-driven parts (row virtualization)
  // need its `scrollTop`. Published through a stable context object with a reactive getter so
  // consumers read the signal when the element attaches, without a provider value swap.
  const [viewport, setViewport] = createSignal<HTMLDivElement | null>(null)
  const scrollTo = (options: TableScrollToOptions) => {
    viewport()?.scrollTo(options)
  }
  const scrollContext: TableScrollContextValue = {
    get element() {
      return viewport()
    },
    scrollTo,
  }
  local.ref?.({ scrollTo })
  const handleScroll = (event: { currentTarget: HTMLDivElement }) => {
    const element = event.currentTarget
    if (!local.onScroll) return
    local.onScroll({
      top: element.scrollTop,
      left: element.scrollLeft,
      max: Math.max(0, element.scrollHeight - element.clientHeight),
    })
  }
  // 变量写在容器上：`class` 落在 `<table>`，容器的圆角/边框读不到那一层。
  const variables = createMemo(() => {
    const values: Record<string, string> = {}
    for (const [name, value] of getTableDensityVariables(local.density, {
      rowHeight: '--table-row-height',
      cellPaddingX: '--table-cell-padding-x',
      cellPaddingY: '--table-cell-padding-y',
    })) {
      values[name] = value
    }
    if (isSticky()) {
      values['--table-sticky-offset'] = toCssSize(stickyOptions()?.offsetHeader) ?? '0px'
      values['--table-sticky-scroll-offset'] = toCssSize(stickyOptions()?.offsetScroll) ?? '0px'
    }
    // 行 hover 走变量而不是删 class：删掉后 `data-[state=selected]` / `has-aria-expanded` 的
    // 优先级关系会变，选中行可能反而失去底色。这里只把 hover 色置空，其他状态原样保留。
    if (local.hoverable === false) values['--table-row-hover-background'] = 'transparent'
    return values
  })
  const content = () => (
    <table
      {...rest}
      data-slot="table"
      class={cn(tableClassName, local.class)}
      aria-busy={isLoading() || undefined}
      style={mergeStyle(
        minWidth() === undefined ? undefined : { 'min-width': minWidth() },
        local.style,
      )}
    >
      {local.children}
    </table>
  )
  // Inside the scroll host, so it never scrolls with the rows, and anchored below the sticky
  // header: the header stays readable while the body is masked. The rows stay mounted, which
  // is what keeps the column widths and the scroll position across a refresh.
  const loadingOverlay = () => {
    if (!isLoading()) return null
    const current = loadingProps()
    return (
      <div
        data-slot="table-loading"
        aria-live="polite"
        class={cn(tableLoadingClassName, current?.className)}
        style={{ top: `var(${tableHeaderHeightProperty}, 0px)`, ...current?.style }}
      >
        {current?.content ?? (
          <>
            <Spinner size="sm" />
            <SpinnerText>{current?.label ?? 'Loading…'}</SpinnerText>
          </>
        )}
      </div>
    )
  }
  const containerClasses = () =>
    cn(
      tableContainerClassName,
      local.border && tableBorderedClassName,
      local.striped && tableStripedClassName,
      isSticky() ? 'overflow-visible' : 'overflow-hidden',
      local.containerClassName,
    )

  return (
    <Show
      when={isSticky()}
      fallback={
        <div
          data-slot="table-container"
          aria-busy={isLoading() || undefined}
          class={containerClasses()}
          style={{ ...variables(), ...local.containerStyle }}
        >
          <ScrollbarRoot ref={scrollRootRef} class="w-full" autoHide="never">
            <ScrollbarViewport
              ref={setViewport}
              overflow={{ x: 'auto', y: 'auto' }}
              class={cn(
                'h-auto w-full',
                // The scrollbar is an absolute overlay, so the viewport must not reserve bottom
                // padding for it: padding shrinks the sticky view rectangle and a sticky footer
                // would stop above that strip while body rows keep painting through it.
                // A first load has no rows to cover yet, so the overlay would collapse to the header
                // height and show nothing. Give the scroll area a floor while loading; with rows in
                // place the content is taller anyway and this has no effect.
                isLoading() && 'min-h-24',
              )}
              style={maxHeight() === undefined ? undefined : { 'max-height': maxHeight() }}
              onScroll={handleScroll}
            >
              <TableScrollContext.Provider value={scrollContext}>
                {content()}
              </TableScrollContext.Provider>
            </ScrollbarViewport>
            {/* Sticky header and pinned cells sit at z-30/z-20, so the bars have to clear them or the
                thumb gets clipped into fragments wherever a sticky layer overlaps it. */}
            <ScrollbarBar axis="x" class="z-40">
              <ScrollbarTrack axis="x">
                <ScrollbarThumb axis="x" />
              </ScrollbarTrack>
            </ScrollbarBar>
            <ScrollbarBar
              axis="y"
              class="z-40"
              style={{ top: `var(${tableHeaderHeightProperty}, 0px)` }}
            >
              <ScrollbarTrack axis="y">
                <ScrollbarThumb axis="y" />
              </ScrollbarTrack>
            </ScrollbarBar>
            <ScrollbarCorner class="z-40" />
            {loadingOverlay()}
          </ScrollbarRoot>
        </div>
      }
    >
      {/* 页面级吸顶：不自建滚动容器，否则 CSS 会把 `overflow-y` 也算成 auto，表头只会相对它吸顶。 */}
      <div
        ref={scrollRootRef}
        data-slot="table-container"
        aria-busy={isLoading() || undefined}
        class={containerClasses()}
        style={{ ...variables(), ...local.containerStyle }}
      >
        <TableScrollContext.Provider value={scrollContext}>
          {content()}
        </TableScrollContext.Provider>
        {loadingOverlay()}
      </div>
    </Show>
  )
}

export const Table = TableRoot
