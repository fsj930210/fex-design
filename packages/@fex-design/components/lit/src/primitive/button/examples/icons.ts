import { html } from 'lit'
import { customElement } from 'lit/decorators.js'
import { buttonClassName } from '@fex-design/components-styles/button'
import { Button, ButtonIcon } from '@fex-design/lit/primitive/button'
import { PlusIcon } from '@fex-design/lit/icons/plus'
import { ExampleElement } from './example-element'

@customElement('button-icons-primitive-example')
export class IconsExample extends ExampleElement {
  protected override render(): unknown {
    return html`
      <div class="flex flex-wrap items-center gap-3">
        <primitive-button class="${buttonClassName()}">
          <primitive-button-icon><icon-plus></icon-plus></primitive-button-icon>
          Create
        </primitive-button>
        <primitive-button class="${buttonClassName()}">
          Continue
          <primitive-button-icon placement="end"><icon-plus></icon-plus></primitive-button-icon>
        </primitive-button>
        <primitive-button class="${buttonClassName({ size: 'icon-md' })}" aria-label="Create">
          <primitive-button-icon><icon-plus></icon-plus></primitive-button-icon>
        </primitive-button>
      </div>
    `
  }
}
