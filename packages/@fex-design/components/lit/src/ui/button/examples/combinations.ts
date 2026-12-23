import { html } from 'lit'
import { customElement } from 'lit/decorators.js'
import { Button } from '@fex-design/lit/ui/button'
import { PlusIcon } from '@fex-design/lit/icons/plus'
import { ExampleElement } from './example-element'

@customElement('button-combinations-ui-example')
export class CombinationsExample extends ExampleElement {
  protected override render(): unknown {
    return html`
      <div class="flex flex-wrap items-center gap-3">
        <div dir="ltr">
          <ui-button variant="solid" color="danger" size="lg" effect="press">
            <icon-plus slot="start"></icon-plus>
            Delete
          </ui-button>
        </div>
        <div dir="rtl">
          <ui-button variant="outlined" effect="expand-icon" icon-placement="end">
            <icon-plus slot="end"></icon-plus>
            متابعة
          </ui-button>
        </div>
      </div>
    `
  }
}
