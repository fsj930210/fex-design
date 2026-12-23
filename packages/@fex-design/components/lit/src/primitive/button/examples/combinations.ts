import { html } from 'lit'
import { customElement } from 'lit/decorators.js'
import { buttonClassName } from '@fex-design/components-styles/button'
import { Button, ButtonIcon } from '@fex-design/lit/primitive/button'
import { PlusIcon } from '@fex-design/lit/icons/plus'
import { ExampleElement } from './example-element'

@customElement('button-combinations-primitive-example')
export class CombinationsExample extends ExampleElement {
  protected override render(): unknown {
    return html`
      <div class="flex flex-wrap items-center gap-3">
        <div dir="ltr">
          <primitive-button
            class="${buttonClassName({
              variant: 'solid',
              color: 'danger',
              size: 'lg',
              effect: 'press',
            })}"
            variant="solid"
            color="danger"
            data-effect="press"
          >
            <primitive-button-icon><icon-plus></icon-plus></primitive-button-icon>
            Delete
          </primitive-button>
        </div>
        <div dir="rtl">
          <primitive-button
            class="${buttonClassName({ variant: 'outlined', effect: 'expand-icon' })}"
            variant="outlined"
            data-effect="expand-icon"
          >
            متابعة
            <primitive-button-icon placement="end"><icon-plus></icon-plus></primitive-button-icon>
          </primitive-button>
        </div>
      </div>
    `
  }
}
