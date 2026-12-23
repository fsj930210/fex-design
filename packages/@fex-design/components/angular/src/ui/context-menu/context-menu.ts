import { ChangeDetectionStrategy, Component, ElementRef, TemplateRef, inject, input, output, type AfterViewInit } from '@angular/core'
import { ContextMenuRoot, ContextMenuTrigger, ContextMenuContent } from '@fex-design/angular/primitive/context-menu'
import { PopoverPortal } from '@fex-design/angular/primitive/popover'
import { MenuItems, type MenuItemData, type MenuItemTemplateContext, type MenuClassNames, type MenuStyles } from '@fex-design/angular/ui/menu'
import type { NativeStyle } from '@fex-design/angular/signals/merge-style'
import type { ContextMenuOptions } from '@fex-design/core/overlay/context-menu/types'

export type ContextMenuClassNames = MenuClassNames & { content?: string }
export type ContextMenuStyles = MenuStyles & { content?: NativeStyle }

@Component({ selector: 'div[contextMenu]', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush, host: { '[attr.class]': 'null', '[style.display]': "'contents'" }, styles: [':host { display: contents !important; }'], imports: [ContextMenuRoot, ContextMenuTrigger, ContextMenuContent, PopoverPortal, MenuItems], template: `<div contextMenuRoot [open]="open()" [defaultOpen]="defaultOpen()" [popoverProps]="popoverProps()" [menuProps]="menuProps()" [closeOnSelect]="closeOnSelect()" (openChange)="openChange.emit($event)" (activate)="activate.emit($event)"><button contextMenuTrigger [contextMenuTrigger]="payload()" [class]="hostClass()" [dir]="dir()"><ng-content /></button><ng-template popoverPortal><div contextMenuContent [class]="classNames()?.content ?? ''" [style]="styles()?.content"><div menuItems [items]="items()" [itemTemplate]="itemTemplate()" [classNames]="classNames()" [styles]="styles()"></div></div></ng-template></div>` })
export class ContextMenu implements AfterViewInit {
  private readonly host = inject(ElementRef<HTMLElement>)
  readonly items = input.required<readonly MenuItemData[]>()
  readonly payload = input<unknown>()
  readonly hostClass = input<string>('', { alias: 'class' })
  readonly dir = input<'ltr' | 'rtl'>()
  readonly classNames = input<ContextMenuClassNames>()
  readonly styles = input<ContextMenuStyles>()
  readonly open = input<ContextMenuOptions<unknown>['open']>()
  readonly defaultOpen = input<ContextMenuOptions<unknown>['defaultOpen']>()
  readonly popoverProps = input<ContextMenuOptions<unknown>['popoverProps']>()
  readonly menuProps = input<ContextMenuOptions<unknown>['menuProps']>()
  readonly closeOnSelect = input<ContextMenuOptions<unknown>['closeOnSelect']>()
  readonly itemTemplate = input<TemplateRef<MenuItemTemplateContext>>()
  readonly openChange = output<boolean>()
  readonly activate = output<import('@fex-design/core/menu/types').MenuActivateInfo>()

  ngAfterViewInit() {
    this.host.nativeElement.removeAttribute('class')
  }
}




