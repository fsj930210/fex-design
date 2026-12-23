import { html } from 'lit'
import { customElement } from 'lit/decorators.js'
import { Button } from '@fex-design/lit/primitive/button'
import { ExampleElement } from './example-element'

@customElement('button-basic-primitive-example')
export class BasicExample extends ExampleElement {
  protected override render(): unknown {
    return html`
      <div class="flex flex-wrap items-center gap-3">
        <primitive-button>Default</primitive-button>
        <primitive-button variant="solid" color="primary">Primary</primitive-button>
      </div>
    `
  }
}
