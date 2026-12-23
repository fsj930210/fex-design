import { html } from 'lit'
import { customElement } from 'lit/decorators.js'
import { Button } from '@fex-design/lit/ui/button'
import { ExampleElement } from './example-element'

@customElement('button-states-ui-example')
export class StatesExample extends ExampleElement {
  protected override render(): unknown {
    return html`
      <div class="flex flex-wrap items-center gap-6">
        <ui-button>Default</ui-button>
        <ui-button>Hover / Focus</ui-button>
        <ui-button disabled>Disabled</ui-button>
        <ui-button aria-pressed="true">Pressed</ui-button>
      </div>
    `
  }
}
