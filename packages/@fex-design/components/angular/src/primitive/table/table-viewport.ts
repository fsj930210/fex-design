import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  forwardRef,
  inject,
  input,
  viewChild,
} from '@angular/core'
import { cn } from '@fex-design/utils'
import { getInitialHostClassName } from '@fex-design/angular/signals/host-class'
import { mergeStyle, type NativeStyle } from '@fex-design/angular/signals/merge-style'
import {
  ScrollbarBar,
  ScrollbarRoot,
  ScrollbarThumb,
  ScrollbarTrack,
  ScrollbarViewport,
} from '@fex-design/angular/primitive/scrollbar'
import {
  TABLE_SCROLL_CONTEXT,
  type TableScrollContextValue,
  type TableScrollToOptions,
} from './helpers/table-scroll-context'
import { useTableHeaderOffset } from './helpers/table-header-offset'

export interface TableViewportProps {
  height?: number | string
  overflowX?: 'auto' | 'hidden'
  overflowY?: 'auto' | 'hidden'
  class?: string
  style?: NativeStyle
}

@Component({
  selector: 'div[tableViewport]',
  standalone: true,
  exportAs: 'tableViewport',
  providers: [{ provide: TABLE_SCROLL_CONTEXT, useExisting: forwardRef(() => TableViewport) }],
  imports: [ScrollbarRoot, ScrollbarViewport, ScrollbarBar, ScrollbarTrack, ScrollbarThumb],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'data-slot': 'table-viewport',
    '[style.display]': "'contents'",
  },
  templateUrl: './table-viewport.html',
})
export class TableViewport implements TableScrollContextValue {
  readonly height = input<number | string>()
  readonly overflowX = input<'auto' | 'hidden'>('auto')
  readonly overflowY = input<'auto' | 'hidden'>('auto')
  readonly class = input<string>()
  readonly style = input<NativeStyle>()
  private readonly rootRef = viewChild<ElementRef<HTMLDivElement>>('scrollRoot')
  private readonly viewportRef = viewChild<ElementRef<HTMLDivElement>>('viewport')
  private readonly initialClass = getInitialHostClassName()
  private readonly destroyRef = inject(DestroyRef)

  readonly element = computed<HTMLDivElement | null>(
    () => this.viewportRef()?.nativeElement ?? null,
  )
  protected readonly overflow = computed(() => ({
    x: this.overflowX(),
    y: this.overflowY(),
  }))
  protected readonly rootClassName = computed(() =>
    cn('relative', this.initialClass, this.class()),
  )
  protected readonly rootStyle = computed(() => {
    const height = this.height()
    const heightValue = typeof height === 'number' ? `${height}px` : height
    return mergeStyle(
      this.style(),
      heightValue === undefined ? undefined : { height: heightValue },
    )
  })

  constructor() {
    afterNextRender(() => {
      const root = this.rootRef()?.nativeElement
      if (root) this.destroyRef.onDestroy(useTableHeaderOffset(root))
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
}
