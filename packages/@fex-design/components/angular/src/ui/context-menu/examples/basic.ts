import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { ContextMenu } from '@fex-design/angular/ui/context-menu'
@Component({ selector: 'context-menu-ui-basic-example', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush, imports: [ContextMenu], template: `<div class="flex min-h-48 items-center justify-center p-6"><div contextMenu [items]="items" (activate)="activated($event)" class="rounded border border-dashed p-8">右键打开菜单</div><output class="ml-4">最近操作：{{ value() }}</output></div>` })
export class ContextMenuBasicExample {
  readonly value = signal('尚未选择')
  readonly items = [{ value: 'rename', label: '重命名' }, { value: 'copy', label: '复制' }, { value: 'disabled', label: '禁用项', disabled: true }]
  activated(info: { value: string }) { this.value.set(info.value) }
}



