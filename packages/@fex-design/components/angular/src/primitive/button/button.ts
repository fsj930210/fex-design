import type { ButtonColor, ButtonVariant } from '@fex-design/core/button/types'
import { buttonClassName } from '@fex-design/components-styles/button'
import { cn } from '@fex-design/utils'
import { ChangeDetectionStrategy, Component, ElementRef, inject, input } from '@angular/core'
import { createHostClassName } from '@fex-design/angular/signals/host-class'

export function buttonPrimitiveClassName(className?: string) {
  return cn(buttonClassName(), className)
}

@Component({
  selector: 'button[button]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClassName()',
    '[attr.data-slot]': 'dataSlot()',
    '[attr.data-variant]': 'variant()',
    '[attr.data-color]': 'color()',
    '[attr.type]': 'type()',
  },
  templateUrl: './button.html',
})
export class Button {
  readonly class = input<string>()
  readonly element = inject<ElementRef<HTMLButtonElement>>(ElementRef).nativeElement
  readonly variant = input<ButtonVariant>('outlined')
  readonly color = input<ButtonColor>()
  readonly type = input<'button' | 'submit' | 'reset'>('button')
  /** 覆盖 data-slot；透传子组件时用它替换默认的 `button`。 */
  readonly dataSlot = input('button', { alias: 'data-slot' })
  protected readonly hostClassName = createHostClassName(
    () => buttonClassName({ variant: this.variant(), color: this.color() }),
    () => this.class(),
  )
}

export { ButtonGroup } from './button-group'
export { ButtonIcon } from './button-icon'
