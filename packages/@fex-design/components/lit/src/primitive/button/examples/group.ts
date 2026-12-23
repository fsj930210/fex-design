import { html } from 'lit'
import { customElement } from 'lit/decorators.js'
import { buttonClassName } from '@fex-design/components-styles/button'
import { Button, ButtonGroup } from '@fex-design/lit/primitive/button'
import { ExampleElement } from './example-element'

@customElement('button-group-primitive-example')
export class GroupExample extends ExampleElement {
  protected override render(): unknown {
    return html`
      <div class="flex flex-wrap items-center gap-3">
        <primitive-button-group>
          <primitive-button class="${buttonClassName()}">Left</primitive-button>
          <primitive-button class="${buttonClassName()}">Center</primitive-button>
          <primitive-button class="${buttonClassName()}">Right</primitive-button>
        </primitive-button-group>
        <primitive-button-group orientation="vertical" spacing="8">
          <primitive-button class="${buttonClassName()}">Top</primitive-button>
          <primitive-button class="${buttonClassName()}">Bottom</primitive-button>
        </primitive-button-group>
      </div>
    `
  }
}
