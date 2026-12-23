import { ChangeDetectionStrategy, Component } from '@angular/core'
import { ContextMenu } from '@fex-design/angular/ui/context-menu'
@Component({ selector: 'context-menu-ui-direction-example', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush, imports: [ContextMenu], template: `<div class="grid grid-cols-2 gap-4 p-6"><div contextMenu [items]="items" class="rounded border p-6" dir="ltr" [menuProps]="{ dir: 'ltr' }">LTR 右键</div><div contextMenu [items]="items" class="rounded border p-6" dir="rtl" [menuProps]="{ dir: 'rtl' }">RTL 右键</div></div>` })
export class ContextMenuDirectionExample { readonly items = [{ value: 'rename', label: '重命名' }, { value: 'share', label: '分享', children: [{ value: 'copy-link', label: '复制链接' }, { value: 'send', label: '发送' }] }] }



