import { sortableHandleClassName } from '@fex-design/components-styles/sortable'
import { Directive, input } from '@angular/core'
import { createHostClassName } from '@fex-design/angular/signals/host-class'

/**
 * 拖拽把手：`<button button sortableHandle>`。
 * 只输出标记与默认样式，pointerdown 冒泡到 sortableItem 后由 core 依据
 * `activation` 判断能否从这里起拖。
 */
@Directive({
  selector: 'button[sortableHandle]',
  standalone: true,
  exportAs: 'sortableHandle',
  host: {
    '[class]': 'hostClassName()',
    '[attr.data-slot]': "'sortable-handle'",
    '[attr.data-sortable-handle]': "''",
  },
})
export class SortableHandle {
  readonly class = input<string>()
  protected readonly hostClassName = createHostClassName(sortableHandleClassName, () =>
    this.class(),
  )
}
