import { ChangeDetectionStrategy, Component, ElementRef, inject } from '@angular/core'
import { ContextMenu } from '@fex-design/angular/ui/context-menu'
@Component({ selector: 'context-menu-ui-container-example', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush, imports: [ContextMenu], template: `<div #container class="relative p-8"><div contextMenu [items]="items" class="rounded border border-dashed p-8" [popoverProps]="popoverProps">右键打开 容器菜单</div></div>` })
export class ContextMenuContainerExample { readonly items = [{ value: 'rename', label: '重命名' }, { value: 'copy', label: '复制' }]; private readonly host = inject(ElementRef<HTMLElement>); readonly popoverProps = { getPopupContainer: () => this.host.nativeElement } }


