import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  signal,
} from '@angular/core'
import type { Header, TableFeatures } from '@tanstack/angular-table'
import { autoSizeColumns, type ColumnAutoSizeOptions } from '@fex-design/core/table/column-auto-size'
import {
  tableColumnResizeHandleClassName,
  tableColumnResizePreviewClassName,
  tableColumnResizePreviewLabelClassName,
} from '@fex-design/components-styles/table'
import { cn } from '@fex-design/utils'
import { createHostClassName } from '@fex-design/angular/signals/host-class'
import { mergeStyle, type NativeStyle } from '@fex-design/angular/signals/merge-style'

export interface TableColumnResizeHandleProps<TFeatures extends TableFeatures = TableFeatures> {
  header: Header<TFeatures, any>
  label?: string
  class?: string
  style?: NativeStyle
  onResizeStart?: ((header: Header<TFeatures, any>) => void) | undefined
  onResizeEnd?: ((header: Header<TFeatures, any>) => void) | undefined
  /** 双击时覆盖默认 core autosize；不传则量内容并把列宽设为刚好装下。 */
  onDoubleClickAutoSize?: ((header: Header<TFeatures, any>) => void) | undefined
  /** 透传给 core 测量器。 */
  autoSizeOptions?: ColumnAutoSizeOptions | undefined
}

type ColumnResizingSnapshot = {
  startSize?: number | null
  deltaOffset?: number | null
  deltaPercentage?: number | null
  columnSizingStart?: [string, number][]
}

type GuideRect = { top: number; height: number; boundaryX: number }

// 与 TanStack 的提交公式保持一致：所有叶列按同一个 deltaPercentage 缩放。
function getPreviewSize(column: Record<string, any>, state: ColumnResizingSnapshot) {
  const start =
    state.columnSizingStart?.find(([id]) => id === column.id)?.[1] ??
    state.startSize ??
    column.getSize?.()
  if (typeof start !== 'number') return null
  const raw = start * (1 + (state.deltaPercentage ?? 0))
  const min = column.columnDef?.minSize ?? 20
  const max = column.columnDef?.maxSize ?? Number.MAX_SAFE_INTEGER
  return { start, size: Math.round(Math.min(Math.max(raw, min), max)) }
}

@Component({
  selector: 'span[tableColumnResizeHandle]',
  standalone: true,
  exportAs: 'tableColumnResizeHandle',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'separator',
    tabindex: '0',
    '[attr.aria-label]': 'label()',
    'aria-orientation': 'vertical',
    '[attr.data-resizing]': 'resizing() || null',
    '[class]': 'hostClassName()',
    '[style]': 'hostStyle()',
    '(dblclick)': 'handleDoubleClick()',
    '(mousedown)': 'start($event)',
    '(mouseup)': 'endResize()',
    '(touchstart)': 'start($event)',
    '(touchend)': 'endResize()',
    '(keydown)': 'handleKeydown($event)',
  },
  templateUrl: './table-column-resize-handle.html',
})
export class TableColumnResizeHandle<TFeatures extends TableFeatures = TableFeatures> {
  readonly header = input.required<Header<TFeatures, any>>()
  readonly label = input('Resize column')
  readonly class = input<string>()
  readonly style = input<NativeStyle>()
  readonly onResizeStart = input<((header: Header<TFeatures, any>) => void) | undefined>()
  readonly onResizeEnd = input<((header: Header<TFeatures, any>) => void) | undefined>()
  readonly onDoubleClickAutoSize = input<((header: Header<TFeatures, any>) => void) | undefined>()
  readonly autoSizeOptions = input<ColumnAutoSizeOptions | undefined>()

  protected readonly guide = signal<GuideRect | null>(null)
  private readonly api = computed(() => this.header() as any)
  private readonly column = computed(() => this.api().column as Record<string, any>)
  private readonly table = computed(() => this.column().table as Record<string, any> | undefined)
  protected readonly visible = computed(
    () =>
      this.column().getCanResize?.() === true &&
      typeof this.api().getResizeHandler === 'function',
  )
  protected readonly resizing = computed(() => Boolean(this.column().getIsResizing?.()))
  protected readonly preview = computed(() => {
    if (!this.visible() || !this.resizing()) return null
    const table = this.table()
    if (table?.options?.columnResizeMode !== 'onEnd') return null
    const state = table?.atoms?.columnResizing?.get?.() as ColumnResizingSnapshot | undefined
    return state ? getPreviewSize(this.column(), state) : null
  })
  private readonly rtl = computed(() => this.table()?.options?.columnResizeDirection === 'rtl')

  protected readonly hostClassName = createHostClassName(() =>
    cn(tableColumnResizeHandleClassName, this.class()),
  )
  protected readonly hostStyle = computed(() =>
    this.visible()
      ? mergeStyle(this.style())
      : mergeStyle(this.style(), { display: 'none' }),
  )
  protected readonly previewClassName = tableColumnResizePreviewClassName
  protected readonly previewLabelClassName = tableColumnResizePreviewLabelClassName
  protected readonly previewStyle = computed(() => {
    const preview = this.preview()
    const guide = this.guide()
    if (!preview || !guide) return undefined
    const offset = preview.size - preview.start
    return mergeStyle({
      left: guide.boundaryX + (this.rtl() ? -offset : offset),
      top: guide.top,
      height: guide.height,
    })
  })

  protected start(event: MouseEvent | TouchEvent) {
    // 参考线用 fixed 定位贯穿表头与表体：拖动开始时记录表格视口范围和列边界。
    const element = event.currentTarget as HTMLElement | null
    if (!element) return
    const tableRect = element.closest('table')?.getBoundingClientRect()
    const handleRect = element.getBoundingClientRect()
    if (tableRect) {
      this.guide.set({
        top: tableRect.top,
        height: tableRect.height,
        boundaryX: this.rtl() ? handleRect.left : handleRect.right,
      })
    }
    this.onResizeStart()?.(this.header())
    this.api().getResizeHandler!()(event)
  }

  protected endResize() {
    this.onResizeEnd()?.(this.header())
  }

  protected handleKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') this.endResize()
  }

  protected handleDoubleClick() {
    const custom = this.onDoubleClickAutoSize()
    if (custom) {
      custom(this.header())
      return
    }
    const table = this.table()
    if (table) {
      autoSizeColumns(table as any, [this.column() as any], this.autoSizeOptions())
    } else {
      this.column().resetSize?.()
    }
  }
}
