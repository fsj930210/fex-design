import { ChangeDetectionStrategy, Component, ElementRef, inject } from '@angular/core'
import { ContextMenuContent, ContextMenuRoot, ContextMenuTrigger } from '@fex-design/angular/primitive/context-menu'
import { PopoverPortal } from '@fex-design/angular/primitive/popover'
import { MenuItem } from '@fex-design/angular/primitive/menu'
@Component({ selector: 'context-menu-portal-example', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush, imports: [ContextMenuRoot, ContextMenuTrigger, ContextMenuContent, PopoverPortal, MenuItem], template: `<div #container class="relative p-8"><div contextMenuRoot [popoverProps]="popoverProps"><button contextMenuTrigger class="rounded border border-dashed p-8">右键打开 容器菜单</button><ng-template popoverPortal><div contextMenuContent><button menuItem value="rename">重命名</button><button menuItem value="copy">复制</button></div></ng-template></div></div>` })
export class ContextMenuContainerExample { private readonly host = inject(ElementRef<HTMLElement>); readonly popoverProps = { getPopupContainer: () => this.host.nativeElement } }
