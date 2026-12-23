import { html } from 'lit'
import { customElement } from 'lit/decorators.js'
import { Button } from '@fex-design/lit/ui/button'
import { PlusIcon } from '@fex-design/lit/icons/plus'
import { ExampleElement } from './example-element'

const effects = [
  'expand-icon',
  'ring-hover',
  'shine-hover',
  'gooey-start',
  'gooey-end',
  'underline',
  'hover-underline',
  'press',
] as const

@customElement('button-effects-ui-example')
export class EffectsExample extends ExampleElement {
  protected override render(): unknown {
    return html`
      <div class="flex flex-wrap items-center gap-3">
        ${effects.map(
          (item) => html`
            <ui-button effect="${item}">
              <icon-plus slot="start"></icon-plus>
              ${item}
            </ui-button>
          `,
        )}
      </div>
    `
  }
}
