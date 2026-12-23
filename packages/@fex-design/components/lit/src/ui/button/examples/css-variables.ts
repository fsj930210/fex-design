import { html } from 'lit'
import { customElement } from 'lit/decorators.js'
import { Button } from '@fex-design/lit/ui/button'
import { ExampleElement } from './example-element'

@customElement('button-css-variables-ui-example')
export class CssVariablesExample extends ExampleElement {
  protected override render(): unknown {
    return html`
      <div class="flex flex-wrap items-center gap-3">
        <ui-button>默认按钮</ui-button>
        <ui-button
          variant="solid"
          loading
          loading-icon-class="size-5 text-violet-100"
          class="[--button-height:3rem] [--button-content-gap:0.75rem] [--button-color:#7c3aed] [--button-color-foreground:white] [--button-color-hover:#6d28d9]"
        >
          实例变量按钮
        </ui-button>
      </div>
    `
  }
}
