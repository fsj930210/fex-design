import { html } from 'lit'
import { customElement } from 'lit/decorators.js'
import { Button, ButtonIcon } from '@fex-design/lit/primitive/button'
import { LoadingIcon } from '@fex-design/lit/icons/loading'
import { ExampleElement } from './example-element'

@customElement('button-semantic-styles-primitive-example')
export class ButtonSemanticStylesExample extends ExampleElement {
  protected override render(): unknown {
    return html`
      <div class="flex flex-wrap gap-4">
        <primitive-button disabled data-loading="true">
          <primitive-button-icon data-icon="inline-start" class="rounded bg-violet-100 p-0.5">
            <icon-loading class="size-[1em] animate-spin text-violet-700"></icon-loading>
          </primitive-button-icon>
          Start
        </primitive-button>
        <primitive-button disabled data-loading="true">
          End
          <primitive-button-icon data-icon="inline-end" class="rounded bg-cyan-100 p-0.5">
            <icon-loading class="size-[1em] animate-spin text-cyan-700"></icon-loading>
          </primitive-button-icon>
        </primitive-button>
      </div>
    `
  }
}
