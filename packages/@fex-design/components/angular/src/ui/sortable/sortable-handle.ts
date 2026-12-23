import { buttonClassName } from '@fex-design/components-styles/button'
import { sortableHandleClassName } from '@fex-design/components-styles/sortable'
import { GripVerticalIcon } from '@fex-design/angular/icons/grip-vertical'
import { createHostClassName } from '@fex-design/angular/signals/host-class'
import { createHostStyle } from '@fex-design/angular/signals/host-style'
import { cn } from '@fex-design/utils'
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core'
import { SortableRoot } from './sortable'

/**
 * 拖拽把手：`<button sortableHandle>`，放在 `#item` 模板里的任意位置。
 *
 * 只启用把手起拖需要同时设 `[activation]="['handle']"`。
 * 未投影内容时渲染内置抓取图标；`classNames.handle` / `styles.handle` 从这里取。
 */
@Component({
  selector: 'button[sortableHandle]',
  standalone: true,
  imports: [GripVerticalIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    type: 'button',
    'data-slot': 'sortable-handle',
    'data-sortable-handle': '',
    '[class]': 'hostClassName()',
    '[style]': 'hostStyle()',
  },
  template: `
    <ng-content>
      <svg gripVerticalIcon class="size-4"></svg>
    </ng-content>
  `,
})
export class SortableHandle {
  readonly class = input<string>()

  private readonly parent = inject(SortableRoot, { optional: true })
  private readonly nativeStyle = createHostStyle()

  protected readonly hostClassName = createHostClassName(() =>
    cn(
      buttonClassName({ variant: 'text' }),
      sortableHandleClassName,
      this.parent?.classNames().handle,
      this.class(),
    ),
  )

  protected readonly hostStyle = computed(() => {
    const part = this.parent?.styles().handle
    if (!part) return this.nativeStyle() || null
    const user = this.nativeStyle()
    return user ? `${user};${part}` : part
  })
}
