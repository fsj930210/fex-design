import { html } from 'lit'
import { customElement } from 'lit/decorators.js'
import { buttonClassName } from '@fex-design/components-styles/button'
import { Button } from '@fex-design/lit/primitive/button'
import { ExampleElement } from './example-element'

@customElement('button-states-primitive-example')
export class StatesExample extends ExampleElement {
  protected override render(): unknown {
    return html`
      <div class="flex flex-wrap items-center gap-6">
        <primitive-button class="${buttonClassName()}">Default</primitive-button>
        <primitive-button class="${buttonClassName()}">Hover / Focus</primitive-button>
        <primitive-button class="${buttonClassName()}" disabled>Disabled</primitive-button>
        <primitive-button class="${buttonClassName()}" aria-pressed="true">
          Pressed
        </primitive-button>
      </div>
    `
  }
}
