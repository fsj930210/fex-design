import { Directive, ElementRef, inject, input, type OnDestroy, type OnInit } from '@angular/core'
import { SORTABLE_CONTEXT } from './sortable-context'

/**
 * 额外容器：`<div [sortableRegion]="'left'">`。
 * 同一个 sortable 根下可以有多个区域，跨区域拖拽由 core 处理。
 */
@Directive({
  selector: '[sortableRegion]',
  standalone: true,
  exportAs: 'sortableRegion',
  host: {
    '[attr.data-slot]': "'sortable-region'",
    '[attr.data-sortable-container]': 'containerId()',
  },
})
export class SortableRegion implements OnInit, OnDestroy {
  readonly containerId = input.required<string>({ alias: 'sortableRegion' })

  private readonly context = inject(SORTABLE_CONTEXT)
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef)
  private cleanup: (() => void) | undefined

  ngOnInit() {
    this.cleanup = this.context.registerContainer(this.containerId(), this.elementRef.nativeElement)
  }

  ngOnDestroy() {
    this.cleanup?.()
  }
}
