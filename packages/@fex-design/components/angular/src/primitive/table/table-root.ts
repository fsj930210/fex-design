import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  TemplateRef,
  afterNextRender,
  booleanAttribute,
  computed,
  forwardRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core'
import type { Signal } from '@angular/core'
import { NgTemplateOutlet } from '@angular/common'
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
import { createHostClassName } from '@fex-design/angular/signals/host-class'
import { mergeStyle, type NativeStyle } from '@fex-design/angular/signals/merge-style'
import {
  ScrollbarBar,
  ScrollbarCorner,
  ScrollbarRoot,
  ScrollbarThumb,
  ScrollbarTrack,
  ScrollbarViewport,
} from '@fex-design/angular/primitive/scrollbar'
import { Spinner, SpinnerText } from '@fex-design/angular/primitive/spinner'
import {
  TABLE_SCROLL_CONTEXT,
  type TableScrollContextValue,
  type TableScrollToOptions,
} from './helpers/table-scroll-context'
import { useTableHeaderOffset } from './helpers/table-header-offset'

export type TableProps = Record<string, unknown>

export interface TableLoadingProps {
  spinning?: boolean
  /** 覆盖层内容，默认是项目 `Spinner` + `label`。 */
  content?: TemplateRef<unknown>
  /** 默认加载文案，`content` 给了就不渲染。 */
  label?: string
  className?: string
  style?: NativeStyle
}

export interface TableScrollOptions {
  x?: number | string | true
  y?: number | string
}

export interface TableStickyOptions {
  offsetHeader?: number | string
  offsetScroll?: number | string
}

export interface TableRootProps {
  loading?: boolean | TableLoadingProps
  containerClassName?: string
  containerStyle?: NativeStyle
  tableClassName?: string
  tableStyle?: NativeStyle
  scroll?: TableScrollOptions
  sticky?: boolean | TableStickyOptions
  density?: TableDensity
  hoverable?: boolean
  border?: boolean
  striped?: boolean
  class?: string
}

const toCssSize = (value: number | string | undefined): string | undefined =>
  typeof value === 'number' ? `${value}px` : value

@Component({
  selector: 'div[tableRoot]',
  standalone: true,
  exportAs: 'tableRoot',
  providers: [{ provide: TABLE_SCROLL_CONTEXT, useExisting: forwardRef(() => TableRoot) }],
  imports: [
    NgTemplateOutlet,
    ScrollbarRoot,
    ScrollbarViewport,
    ScrollbarBar,
    ScrollbarTrack,
    ScrollbarThumb,
    ScrollbarCorner,
    Spinner,
    SpinnerText,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClassName()',
    '[style]': 'hostStyle()',
    '[attr.data-slot]': "'table-container'",
    '[attr.aria-busy]': 'isLoading() || null',
  },
  templateUrl: './table-root.html',
})
export class TableRoot implements TableScrollContextValue {
  readonly loading = input<boolean | TableLoadingProps>(false)
  readonly containerClassName = input<string>()
  readonly containerStyle = input<NativeStyle>()
  readonly tableClassName = input<string>()
  readonly tableStyle = input<NativeStyle>()
  readonly scroll = input<TableScrollOptions>()
  readonly sticky = input<boolean | TableStickyOptions>(false)
  readonly density = input<TableDensity>()
  readonly hoverable = input(true, { transform: booleanAttribute })
  readonly border = input(false, { transform: booleanAttribute })
  readonly striped = input(false, { transform: booleanAttribute })
  readonly class = input<string>()
  readonly scrollChange = output<{ top: number; left: number; max: number }>()

  // 字符串查询命中带指令的元素时，Angular 默认读返回指令实例而非 DOM 节点；必须显式 read ElementRef
  // 拿回节点本身。不写 locator 类型参数，让 read 推断结果类型。
  private readonly viewportRef: Signal<ElementRef<HTMLDivElement>> = viewChild.required(
    'viewport',
    { read: ElementRef },
  )
  private readonly host = inject<ElementRef<HTMLDivElement>>(ElementRef).nativeElement
  private readonly destroyRef = inject(DestroyRef)

  // sticky 下视口不滚动（表头相对外层容器吸顶），对调用方表现为没有内部视口：
  // `scrollTo` 此时为空操作，与其他框架「页面级 sticky 下无内部视口」的语义对齐。
  readonly element = computed<HTMLDivElement | null>(() =>
    this.isSticky() ? null : (this.viewportRef()?.nativeElement ?? null),
  )
  protected readonly isSticky = computed(() => Boolean(this.sticky()))
  protected readonly loadingProps = computed<TableLoadingProps | undefined>(() => {
    const loading = this.loading()
    return typeof loading === 'object' ? loading : undefined
  })
  protected readonly isLoading = computed(() => {
    const loading = this.loading()
    return typeof loading === 'object' ? loading.spinning !== false : Boolean(loading)
  })
  protected readonly loadingLabel = computed(() => this.loadingProps()?.label ?? 'Loading…')
  protected readonly loadingContent = computed(() => this.loadingProps()?.content)
  protected readonly loadingClassName = computed(() =>
    cn(tableLoadingClassName, this.loadingProps()?.className),
  )
  protected readonly loadingStyle = computed(() =>
    mergeStyle(
      { top: `var(--table-header-height, 0px)` },
      this.loadingProps()?.style,
    ),
  )
  protected readonly fixedOverflowOptions = { x: 'auto', y: 'auto' } as const
  private readonly maxHeight = computed(() => toCssSize(this.scroll()?.y))
  private readonly minWidth = computed(() => {
    const x = this.scroll()?.x
    return x === true ? undefined : toCssSize(x)
  })
  protected readonly viewportClassName = computed(() =>
    cn(
      'h-auto w-full',
      this.isLoading() && 'min-h-24',
    ),
  )
  protected readonly viewportStyle = computed(() =>
    mergeStyle(
      this.maxHeight() === undefined ? undefined : { maxHeight: this.maxHeight() },
      // sticky 时内联 overflow 覆盖 scrollbar 的 overflow-* class：视口不再是滚动容器，
      // 表头才能相对外层滚动容器吸顶（React 层 sticky 分支不建滚动容器，语义对齐）。
      this.isSticky() ? { overflow: 'visible' } : undefined,
    ),
  )
  // scrollbarRoot 的 class 里有 overflow-hidden，同样用内联样式在 sticky 时置为 visible。
  protected readonly scrollRootStyle = computed(() =>
    this.isSticky() ? { overflow: 'visible' } : undefined,
  )
  protected readonly resolvedTableClassName = computed(() =>
    cn(tableClassName, this.tableClassName()),
  )
  protected readonly resolvedTableStyle = computed(() =>
    mergeStyle(this.minWidth() === undefined ? undefined : { minWidth: this.minWidth() }, this.tableStyle()),
  )
  private readonly variables = computed<Record<string, string>>(() => {
    const values: Record<string, string> = {}
    for (const [name, value] of getTableDensityVariables(this.density(), {
      rowHeight: '--table-row-height',
      cellPaddingX: '--table-cell-padding-x',
      cellPaddingY: '--table-cell-padding-y',
    })) {
      values[name] = value
    }
    const sticky = this.sticky()
    if (sticky) {
      const options = typeof sticky === 'object' ? sticky : undefined
      values['--table-sticky-offset'] = toCssSize(options?.offsetHeader) ?? '0px'
      values['--table-sticky-scroll-offset'] = toCssSize(options?.offsetScroll) ?? '0px'
    }
    if (!this.hoverable()) values['--table-row-hover-background'] = 'transparent'
    return values
  })
  protected readonly hostStyle = computed(() =>
    mergeStyle(this.variables(), this.containerStyle()),
  )
  protected readonly hostClassName = createHostClassName(
    () =>
      cn(
        tableContainerClassName,
        this.border() && tableBorderedClassName,
        this.striped() && tableStripedClassName,
        this.isSticky() ? 'overflow-visible' : 'overflow-hidden',
        this.containerClassName(),
      ),
    () => this.class(),
  )

  constructor() {
    afterNextRender(() => {
      this.destroyRef.onDestroy(useTableHeaderOffset(this.host))
    })
  }

  scrollTo(options: TableScrollToOptions) {
    const element = this.element()
    if (!element) return
    const scrollOptions: ScrollToOptions = {}
    if (options.top !== undefined) scrollOptions.top = options.top
    if (options.left !== undefined) scrollOptions.left = options.left
    if (options.behavior !== undefined) scrollOptions.behavior = options.behavior
    element.scrollTo(scrollOptions)
  }

  protected handleScroll(event: Event) {
    const element = event.currentTarget as HTMLDivElement
    this.scrollChange.emit({
      top: element.scrollTop,
      left: element.scrollLeft,
      max: Math.max(0, element.scrollHeight - element.clientHeight),
    })
  }
}
