import {
  Component,
  ChangeDetectionStrategy,
  ElementRef,
  inject,
  input,
  type AfterViewInit,
  type OnDestroy,
} from '@angular/core'
import { createHostClassName } from '@fex-design/angular/signals/host-class'
import { menuRootClassName, menuContentClassName } from '@fex-design/components-styles/menu'
import { cn } from '@fex-design/utils'
import { MenuRoot } from './menu-root'
import { MENU_BINDING } from './context'
@Component({
  selector: 'div[menuContent]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClass()',
    '[attr.dir]': 'binding.controller.getSnapshot().dir',
    'data-slot': 'menu-content',
  },
  template: '<ng-content />',
})
export class MenuContent implements AfterViewInit, OnDestroy {
  protected readonly menu = inject(MenuRoot, { optional: true })
  protected readonly binding = inject(MENU_BINDING)
  readonly className = input<string | undefined>(undefined, { alias: 'class' })
  protected readonly hostClass = createHostClassName(() => {
    const state = this.binding.controller.getSnapshot()
    return cn(
      menuRootClassName({ size: state.size }),
      menuContentClassName({ layout: state.layout }),
    )
  }, this.className)
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
  private stop?: () => void
  ngAfterViewInit() {
    this.stop = this.binding.bindContent(this.element)
  }
  ngOnDestroy() {
    this.stop?.()
  }
}
