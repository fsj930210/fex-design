import {
  ChangeDetectionStrategy,
  Component,
  inject,
} from '@angular/core'
import { ContextMenuRoot } from './context-menu-root'
import {
  popoverContentClassName,
  popoverMenuContentClassName,
} from '@fex-design/components-styles/popover'
import { cn } from '@fex-design/utils'
import { createHostClassName } from '@fex-design/angular/signals/host-class'
import { PopoverContent } from '../popover/popover-content'
import { MenuRoot } from '../menu/menu-root'
import { menuContentClassName, menuRootClassName } from '@fex-design/components-styles/menu'

@Component({
  selector: 'div[contextMenuContent]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'menu',
    '[class]': 'hostClassName()',
  },
  template: '<ng-content />',
})
export class ContextMenuContent extends PopoverContent {
  protected readonly contextMenu = inject(ContextMenuRoot)
  protected readonly menu = inject(MenuRoot)
  private stop?: () => void
  protected override readonly hostClassName = createHostClassName(
    () => cn(
      popoverContentClassName(),
      popoverMenuContentClassName,
      menuRootClassName({ size: this.menu.binding.snapshot().size, color: 'none' }),
      menuContentClassName({ layout: 'vertical', background: 'none' }),
    ),
    () => this.className() || undefined,
  )
  override ngAfterViewInit() {
    super.ngAfterViewInit()
    this.stop = this.contextMenu.controller.bindContent(this.element)
  }
  override ngOnDestroy() {
    this.stop?.()
    super.ngOnDestroy()
  }
}



