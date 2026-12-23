import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  input,
  type AfterViewInit,
  type OnDestroy,
} from '@angular/core'
import { GripVerticalIcon } from '@fex-design/angular/icons/grip-vertical'
import { createHostClassName } from '@fex-design/angular/signals/host-class'
import { mergeStyle } from '@fex-design/angular/signals/merge-style'
import { sortableOverlayClassName } from '@fex-design/components-styles/sortable'
import { cn } from '@fex-design/utils'

/**
 * 面板拖拽跟随浮层：挂到 body，避免被 PopoverContent 的滚动容器裁剪。
 * 宽度取自 core 测得的几何（把手矩形），这里改为内容自适应。
 */
@Component({
  selector: 'div[tableColumnsPanelOverlay]',
  standalone: true,
  imports: [GripVerticalIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClassName()',
    '[style]': 'hostStyle()',
    'data-slot': 'table-columns-panel-overlay',
  },
  template: `
    <svg gripVerticalIcon class="size-3.5 shrink-0 text-muted-foreground"></svg>
    <span class="min-w-0 flex-1 truncate">{{ label() }}</span>
    @if (count() !== undefined) {
      <span class="shrink-0 text-[10px] tabular-nums text-muted-foreground">{{ count() }}</span>
    }
  `,
})
export class TableColumnsPanelOverlay implements AfterViewInit, OnDestroy {
  readonly label = input.required<string>()
  readonly count = input<string | undefined>()
  readonly overlayStyle = input<Record<string, string | number | undefined>>({})

  private readonly element = inject<ElementRef<HTMLDivElement>>(ElementRef).nativeElement
  private originalParent: Node | null = null

  protected readonly hostClassName = createHostClassName(() =>
    cn(sortableOverlayClassName, 'flex items-center gap-2 px-2 py-1.5 text-sm'),
  )
  protected readonly hostStyle = computed(() =>
    mergeStyle(this.overlayStyle(), { width: 'auto', height: 'auto' }),
  )

  ngAfterViewInit() {
    const target = this.element.ownerDocument.body
    this.originalParent = this.element.parentNode
    if (this.element.parentNode !== target) target.appendChild(this.element)
  }

  ngOnDestroy() {
    if (this.originalParent && this.element.parentNode !== this.originalParent) {
      this.originalParent.appendChild(this.element)
    }
  }
}
