import { html } from 'lit'
import { customElement } from 'lit/decorators.js'
import { Button } from '@fex-design/lit/ui/button'
import { PlusIcon } from '@fex-design/lit/icons/plus'
import { ExampleElement } from './example-element'

@customElement('button-icons-ui-example')
export class IconsExample extends ExampleElement {
  protected override render(): unknown {
    return html`
      <div class="flex flex-wrap items-center gap-3">
        <ui-button><icon-plus slot="start"></icon-plus>Create</ui-button>
        <ui-button icon-placement="end">
          <icon-plus slot="end"></icon-plus>
          Continue
        </ui-button>
        <ui-button size="icon-md" aria-label="Create">
          <icon-plus slot="start"></icon-plus>
        </ui-button>
      </div>
    `
  }
}
