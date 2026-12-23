import { ChangeDetectionStrategy, Component } from '@angular/core'
import { ContextMenu } from '@fex-design/angular/ui/context-menu'
@Component({ selector: 'context-menu-ui-css-variables-example', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush, imports: [ContextMenu], template: `<div class="flex min-h-48 items-center justify-center p-6"><div contextMenu [items]="items" class="rounded border p-6" [styles]="{ content: { '--menu-item-height': '48px', '--menu-item-background': '#eff6ff', '--menu-item-hover-background': '#dbeafe', '--popover-padding': '8px' } }">右键打开</div></div>` })
export class ContextMenuCssVariablesExample { readonly items = [{ value: 'rename', label: '重命名' }, { value: 'copy', label: '复制' }] }


