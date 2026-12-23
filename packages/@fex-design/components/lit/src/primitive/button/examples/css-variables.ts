import { html } from 'lit'
import { customElement } from 'lit/decorators.js'
import { Button, ButtonIcon } from '@fex-design/lit/primitive/button'
import { LoadingIcon } from '@fex-design/lit/icons/loading'
import { ExampleElement } from './example-element'

@customElement('button-css-variables-primitive-example')
export class ButtonCssVariablesExample extends ExampleElement {
  protected override render(): unknown {
    return html`
      <div class="flex flex-wrap items-center gap-3">
        <primitive-button>默认按钮</primitive-button>
        <primitive-button
          variant="solid"
          disabled
          data-loading="true"
          class="[--button-height:3rem] [--button-content-gap:0.75rem] [--button-color:#7c3aed] [--button-color-foreground:white] [--button-color-hover:#6d28d9]"
        >
          <primitive-button-icon data-icon="inline-start">
            <icon-loading class="size-5 text-violet-100 animate-spin"></icon-loading>
          </primitive-button-icon>
          实例变量按钮
        </primitive-button>
      </div>
    `
  }
}
