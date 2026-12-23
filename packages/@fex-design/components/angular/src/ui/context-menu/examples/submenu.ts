import { ChangeDetectionStrategy, Component } from '@angular/core'
import { ContextMenu } from '@fex-design/angular/ui/context-menu'
@Component({ selector: 'context-menu-ui-submenu-example', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush, imports: [ContextMenu], template: `<div contextMenu [items]="items" class="rounded border border-dashed p-8">右键打开菜单</div>` })
export class ContextMenuSubmenuExample { readonly items = [{ value: 'rename', label: '重命名' }, { value: 'share', label: '分享', children: [{ value: 'copy-link', label: '复制链接' }, { value: 'send', label: '发送' }] }] }


