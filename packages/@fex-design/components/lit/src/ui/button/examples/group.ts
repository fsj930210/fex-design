import { html } from 'lit'
import { customElement } from 'lit/decorators.js'
import { Button, ButtonGroup } from '@fex-design/lit/ui/button'
import { ExampleElement } from './example-element'

@customElement('button-group-ui-example')
export class GroupExample extends ExampleElement {
  protected override render(): unknown {
    return html`
      <div class="flex flex-wrap items-center gap-3">
        <primitive-button-group>
          <ui-button>Left</ui-button>
          <ui-button>Center</ui-button>
          <ui-button>Right</ui-button>
        </primitive-button-group>
        <primitive-button-group orientation="vertical" spacing="8">
          <ui-button>Top</ui-button>
          <ui-button>Bottom</ui-button>
        </primitive-button-group>
      </div>
    `
  }
}
