import { ChangeDetectionStrategy, Component } from '@angular/core'
import { ContextMenu } from '@fex-design/angular/ui/context-menu'
@Component({ selector: 'context-menu-ui-semantic-styles-example', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush, imports: [ContextMenu], template: `<div class="flex min-h-48 items-center justify-center p-6"><div contextMenu [items]="items" class="rounded border border-dashed p-8" [classNames]="{ item: 'font-semibold hover:bg-blue-200' }" [styles]="{ item: { color: '#172554', backgroundColor: '#eff6ff' } }">右键打开菜单</div></div>` })
export class ContextMenuSemanticStylesExample { readonly items = [{ value: 'rename', label: '重命名' }, { value: 'copy', label: '复制' }, { value: 'disabled', label: '禁用项', disabled: true }] }


