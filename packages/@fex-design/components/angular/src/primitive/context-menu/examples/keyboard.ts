import { ChangeDetectionStrategy, Component } from '@angular/core'
import { ContextMenuContent, ContextMenuRoot, ContextMenuTrigger } from '@fex-design/angular/primitive/context-menu'
import { MenuItem } from '@fex-design/angular/primitive/menu'
@Component({ selector: 'context-menu-keyboard-example', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush, imports: [ContextMenuRoot, ContextMenuTrigger, ContextMenuContent, MenuItem], template: `<div contextMenuRoot><button contextMenuTrigger class="rounded border border-dashed p-8">聚焦后按 Shift + F10</button><div contextMenuContent><button menuItem value="rename">重命名</button><button menuItem value="copy">复制</button></div></div>` })
export class ContextMenuKeyboardExample {}
