import { NgTemplateOutlet } from '@angular/common'
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  inject,
  input,
  TemplateRef,
} from '@angular/core'
import { injectVirtualizer, type AngularVirtualizer } from '@tanstack/angular-virtual'
import { tableBodyClassName } from '@fex-design/components-styles/table'
import { createHostClassName } from '@fex-design/angular/signals/host-class'
import { mergeStyle, type NativeStyle } from '@fex-design/angular/signals/merge-style'
import { TABLE_SCROLL_CONTEXT } from './helpers/table-scroll-context'

/** 虚拟表体的命令式入口。虚拟化下不能直接改 `scrollTop`，必须走 virtualizer 才不会被下一帧纠正。 */
export interface TableVirtualBodyHandle {
  scrollToIndex: (
    index: number,
    options?: { align?: 'start' | 'center' | 'end' | 'auto'; behavior?: ScrollBehavior },
  ) => void
  /** 当前渲染的行区间（闭区间），排查「滚到底少一行」这类问题用。 */
  getVisibleRange: () => { start: number; end: number }
}

export interface TableVirtualBodyContext<TRow> {
  $implicit: TRow
  index: number
}

export interface TableVirtualBodyProps<TRow> {
  /** 要虚拟化的行，通常直接传 `table.getRowModel().rows`。 */
  items: readonly TRow[]
  /** 渲染列数，用于上下占位行的 `colSpan`。 */
  columnCount: number
  /** 单行高度，默认 40px。 */
  estimateSize?: number | ((index: number) => number)
  /** 视口外预渲染的行数，默认 6。 */
  overscan?: number
  getItemKey?: (index: number, item: TRow) => string | number
  class?: string
  style?: NativeStyle
}

/**
 * 行虚拟化表体：`<tbody tableVirtualBody [items]="rows" [columnCount]="cols">`，
 * 内容用 `<ng-template let-item let-index="index">` 提供。
 * 未渲染的行由上下两条占位行撑出高度，滚动条长度、列宽对齐仍走原生表格布局。
 */
@Component({
  selector: 'tbody[tableVirtualBody]',
  standalone: true,
  exportAs: 'tableVirtualBody',
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClassName()',
    '[style]': 'hostStyle()',
    'data-slot': 'table-body',
  },
  templateUrl: './table-virtual-body.html',
})
export class TableVirtualBody<TRow = unknown> implements TableVirtualBodyHandle {
  readonly items = input.required<readonly TRow[]>()
  readonly columnCount = input.required<number>()
  readonly estimateSize = input<number | ((index: number) => number)>(40)
  readonly overscan = input(6)
  readonly getItemKey = input<((index: number, item: TRow) => string | number) | undefined>()
  readonly class = input<string>()
  readonly style = input<NativeStyle>()

  private readonly shell = inject(TABLE_SCROLL_CONTEXT, { optional: true })
  protected readonly template =
    contentChild.required<TemplateRef<TableVirtualBodyContext<TRow>>>(TemplateRef)
  protected readonly hasShell = this.shell !== null
  private readonly scrollElement = computed(() => this.shell?.element() ?? null)

  private readonly virtualizer: AngularVirtualizer<HTMLDivElement, HTMLTableRowElement> =
    injectVirtualizer<HTMLDivElement, HTMLTableRowElement>(() => ({
      count: this.items().length,
      scrollElement: this.scrollElement() ?? undefined,
      enabled: Boolean(this.scrollElement()),
      estimateSize: (index) => {
        const estimate = this.estimateSize()
        return typeof estimate === 'function' ? estimate(index) : estimate
      },
      getItemKey: (index) => {
        const item = this.items()[index]
        return item === undefined ? index : (this.getItemKey()?.(index, item) ?? index)
      },
      overscan: this.overscan(),
    }))

  protected readonly virtualItems = computed(() => {
    if (!this.hasShell) return []
    return this.virtualizer.getVirtualItems()
  })
  protected readonly colSpan = computed(() => Math.max(1, this.columnCount()))
  protected readonly paddingStart = computed(() => this.virtualItems()[0]?.start ?? 0)
  protected readonly paddingEnd = computed(() => {
    const items = this.virtualItems()
    const last = items[items.length - 1]
    return last ? Math.max(0, this.virtualizer.getTotalSize() - last.end) : 0
  })

  protected readonly hostClassName = createHostClassName(tableBodyClassName, () => this.class())
  protected readonly hostStyle = computed(() => mergeStyle(this.style()))

  protected spacerStyle(height: number): string {
    return mergeStyle({ height: `${height}px`, padding: 0, border: 0 })
  }

  protected fallbackKey(index: number, item: TRow): string | number {
    return this.getItemKey()?.(index, item) ?? index
  }

  scrollToIndex(
    index: number,
    options?: { align?: 'start' | 'center' | 'end' | 'auto'; behavior?: ScrollBehavior },
  ): void {
    this.virtualizer.scrollToIndex(
      index,
      options as Parameters<typeof this.virtualizer.scrollToIndex>[1],
    )
  }

  getVisibleRange(): { start: number; end: number } {
    const virtualItems = this.virtualItems()
    return {
      start: virtualItems[0]?.index ?? 0,
      end: virtualItems[virtualItems.length - 1]?.index ?? -1,
    }
  }
}
