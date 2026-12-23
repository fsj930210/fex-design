import { html } from 'lit'
import { customElement } from 'lit/decorators.js'
import { Button } from '@fex-design/lit/ui/button'
import { ExampleElement } from './example-element'

@customElement('button-semantic-styles-ui-example')
export class ButtonSemanticStylesExample extends ExampleElement {
  protected override render(): unknown {
    return html`
      <div class="flex flex-wrap gap-4">
        <ui-button loading icon-placement="start" start-icon-class="rounded bg-violet-100 p-0.5" loading-icon-class="text-violet-700">
          Start
        </ui-button>
        <ui-button loading icon-placement="end" end-icon-class="rounded bg-cyan-100 p-0.5" loading-icon-class="text-cyan-700">
          End
        </ui-button>
      </div>
    `
  }
}
