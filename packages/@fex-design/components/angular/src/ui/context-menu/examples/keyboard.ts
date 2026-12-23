import { ChangeDetectionStrategy, Component } from '@angular/core'
import { ContextMenu } from '@fex-design/angular/ui/context-menu'
@Component({ selector: 'context-menu-ui-keyboard-example', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush, imports: [ContextMenu], template: `<div contextMenu [items]="items" class="rounded border border-dashed p-8">聚焦后按 Shift + F10</div>` })
export class ContextMenuKeyboardExample { readonly items = [{ value: 'rename', label: '重命名' }, { value: 'copy', label: '复制' }] }


