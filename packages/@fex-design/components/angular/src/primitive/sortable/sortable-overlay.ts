import { sortableOverlayClassName } from '@fex-design/components-styles/sortable'
import {
  Directive,
  ElementRef,
  computed,
  inject,
  input,
  type AfterViewInit,
  type OnDestroy,
} from '@angular/core'
import { createHostClassName } from '@fex-design/angular/signals/host-class'
import { SORTABLE_CONTEXT } from './sortable-context'

/**
 * 拖拽浮层：`<div sortableOverlay>`，按 core 给出的几何定位。
 * 默认就地渲染在 Root 内，与 item 共享 CSS 变量与主题；传 container 才移动过去。
 * 视觉样式来自 components-styles，core 只负责位置、尺寸与位移。
 */
@Directive({
  selector: '[sortableOverlay]',
  standalone: true,
  exportAs: 'sortableOverlay',
  host: {
    '[class]': 'hostClassName()',
    '[attr.data-slot]': "'sortable-overlay'",
    '[attr.data-sortable-overlay]': "''",
    '[style.position]': 'style().position',
    '[style.top]': 'style().top',
    '[style.left]': 'style().left',
    '[style.width]': 'style().width',
    '[style.height]': 'style().height',
    '[style.transform]': 'style().transform',
    '[style.pointer-events]': 'style()["pointerEvents"]',
    '[style.z-index]': 'style()["zIndex"]',
    '[style.will-change]': 'style()["willChange"]',
    '[style.visibility]': 'style().visibility',
    '[style.display]': 'style().display',
  },
})
export class SortableOverlay implements AfterViewInit, OnDestroy {
  readonly class = input<string>()
  /** 挂载节点。默认留在原位，与 item 共享 CSS 变量与主题。 */
  readonly container = input<HTMLElement>()

  private readonly context = inject(SORTABLE_CONTEXT)
  private readonly element = inject<ElementRef<HTMLDivElement>>(ElementRef).nativeElement
  private originalParent: ParentNode | null = null

  /** 当前被拖拽项的 id；浮层内容按它渲染，和 core 给的几何是同一份快照。 */
  readonly activeId = computed(() => this.context.snapshot().activeId)
  protected readonly style = computed(() => this.context.getOverlayStyle())
  protected readonly hostClassName = createHostClassName(sortableOverlayClassName, () =>
    this.class(),
  )

  ngAfterViewInit() {
    const target = this.container()
    // 没有显式容器就留在原位：搬到 body 会切断 Root 上的 CSS 变量与主题继承。
    if (!target) return
    this.originalParent = this.element.parentNode
    if (this.element.parentNode !== target) {
      target.appendChild(this.element)
    }
  }

  ngOnDestroy() {
    // 归还给原父节点，让 Angular 的模板清理能按原位置移除。
    if (this.originalParent && this.element.parentNode !== this.originalParent) {
      this.originalParent.appendChild(this.element)
    }
  }
}
