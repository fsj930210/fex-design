import { html } from 'lit'
import { customElement } from 'lit/decorators.js'
import { buttonClassName } from '@fex-design/components-styles/button'
import { Button, ButtonIcon } from '@fex-design/lit/primitive/button'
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

@customElement('button-effects-primitive-example')
export class EffectsExample extends ExampleElement {
  protected override render(): unknown {
    return html`
      <div class="flex flex-wrap items-center gap-3">
        ${effects.map(
          (effect) => html`
            <primitive-button
              class="${buttonClassName({ effect })}"
              data-effect="${effect}"
            >
              <primitive-button-icon><icon-plus></icon-plus></primitive-button-icon>
              ${effect}
            </primitive-button>
          `,
        )}
      </div>
    `
  }
}
