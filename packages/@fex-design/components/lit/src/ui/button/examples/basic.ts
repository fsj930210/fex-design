import { html } from 'lit'
import { customElement } from 'lit/decorators.js'
import { Button } from '@fex-design/lit/ui/button'
import { ExampleElement } from './example-element'

@customElement('button-basic-ui-example')
export class BasicExample extends ExampleElement {
  protected override render(): unknown {
    return html`
      <div class="flex flex-wrap items-center gap-3">
        <ui-button>Default</ui-button>
        <ui-button variant="solid" color="primary">Primary</ui-button>
      </div>
    `
  }
}
