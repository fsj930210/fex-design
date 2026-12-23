import { sortableItemClassName } from '@fex-design/components-styles/sortable'
import type { SortableId } from '@fex-design/core/sortable/types'
import {
  Directive,
  ElementRef,
  computed,
  inject,
  input,
  type OnDestroy,
  type OnInit,
} from '@angular/core'
import { createHostClassName } from '@fex-design/angular/signals/host-class'
import { SORTABLE_CONTEXT } from './sortable-context'

/**
 * 可排序项：`<div [sortableItem]="row.id">`。
 * 默认样式、data 属性与指针会话都由指令负责，宿主元素保持原生。
 */
@Directive({
  selector: '[sortableItem]',
  standalone: true,
  exportAs: 'sortableItem',
  host: {
    '[class]': 'hostClassName()',
    '[attr.data-slot]': "'sortable-item'",
    '[attr.data-sortable-id]': 'itemId()',
    '[attr.data-sortable-container-id]': 'resolvedContainerId()',
    '[attr.data-active]': 'state().active ? "true" : null',
    '[attr.data-dragging]': 'state().dragging ? "true" : null',
    '[style.width]': 'style().width',
    '[style.height]': 'style().height',
    '[style.min-width]': 'style()["minWidth"]',
    '[style.min-height]': 'style()["minHeight"]',
    '[style.box-sizing]': 'style()["boxSizing"]',
    '[style.flex-shrink]': 'style()["flexShrink"]',
    '[style.visibility]': 'style().visibility',
    '[style.transition]': 'style().transition',
    '[style.transform]': 'style().transform',
    '[style.z-index]': 'style()["zIndex"]',
    '(pointerdown)': 'onPointerDown($event)',
  },
})
export class SortableItem implements OnInit, OnDestroy {
  readonly itemId = input.required<SortableId>({ alias: 'sortableItem' })
  readonly containerId = input<string>()
  readonly class = input<string>()

  private readonly context = inject(SORTABLE_CONTEXT)
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef)
  private cleanup: (() => void) | undefined

  protected readonly resolvedContainerId = computed(
    () => this.containerId() ?? this.context.containerId(),
  )
  protected readonly state = computed(() => this.context.getItemState(this.itemId()))
  protected readonly style = computed(() => this.context.getItemStyle(this.itemId()))
  protected readonly hostClassName = createHostClassName(sortableItemClassName, () => this.class())

  ngOnInit() {
    this.cleanup = this.context.registerItem(
      this.itemId(),
      this.resolvedContainerId(),
      this.elementRef.nativeElement,
    )
  }

  ngOnDestroy() {
    this.cleanup?.()
  }

  protected onPointerDown(event: PointerEvent) {
    this.context.startDrag(event, this.itemId(), this.resolvedContainerId())
  }
}
