import { ChangeDetectionStrategy, Component } from '@angular/core'
import { ContextMenuContent, ContextMenuRoot, ContextMenuTrigger } from '@fex-design/angular/primitive/context-menu'
import { MenuItem } from '@fex-design/angular/primitive/menu'

@Component({ selector: 'context-menu-css-variables-example', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush, imports: [ContextMenuRoot, ContextMenuTrigger, ContextMenuContent, MenuItem], template: `<div class="flex min-h-48 items-center justify-center p-6"><div contextMenuRoot><button contextMenuTrigger class="rounded border p-6">右键打开</button><div contextMenuContent style="--menu-item-height: 48px; --menu-item-background: #eff6ff; --menu-item-hover-background: #dbeafe; --popover-padding: 8px"><button menuItem value="rename">重命名</button><button menuItem value="copy">复制</button></div></div></div>` })
export class ContextMenuCssVariablesExample {}
