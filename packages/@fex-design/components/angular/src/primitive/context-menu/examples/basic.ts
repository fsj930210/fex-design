import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { ContextMenuRoot, ContextMenuTrigger, ContextMenuContent } from '@fex-design/angular/primitive/context-menu'
import { MenuItem } from '@fex-design/angular/primitive/menu'

@Component({
  selector: 'context-menu-basic-example',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ContextMenuRoot, ContextMenuTrigger, ContextMenuContent, MenuItem],
  template: `<div class="flex min-h-48 items-center justify-center p-6">
    <div contextMenuRoot (activate)="activated($event)">
      <button contextMenuTrigger class="rounded border border-dashed p-8">右键打开菜单</button>
      <div contextMenuContent>
        <button menuItem value="rename">重命名</button>
        <button menuItem value="copy">复制</button>
        <button menuItem value="disabled" disabled>禁用项</button>
      </div>
    </div>
    <output class="ml-4">最近操作：{{ value() }}</output>
  </div>`,
})
export class ContextMenuBasicExample {
  readonly value = signal('尚未选择')
  activated(info: { value: string }) { this.value.set(info.value) }
}
