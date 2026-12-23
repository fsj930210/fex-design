import { html } from 'lit'
import { customElement } from 'lit/decorators.js'
import { Button } from '@fex-design/lit/ui/button'
import { PlusIcon } from '@fex-design/lit/icons/plus'
import { ExampleElement } from './example-element'

const sizes = ['sm', 'md', 'lg', 'icon-sm', 'icon-md', 'icon-lg'] as const

@customElement('button-sizes-ui-example')
export class SizesExample extends ExampleElement {
  protected override render(): unknown {
    return html`
      <div class="flex w-full flex-wrap items-center justify-center gap-x-6 gap-y-4">
        ${sizes.map(
          (item) =>
            item.startsWith('icon')
              ? html`
                  <ui-button size="${item}" aria-label="${item}">
                    <icon-plus slot="start"></icon-plus>
                  </ui-button>
                `
              : html`
                  <ui-button size="${item}">${item}</ui-button>
                `,
        )}
        <ui-button class="h-12 px-6 text-base">custom</ui-button>
        <ui-button class="size-12 px-0" aria-label="custom icon size">
          <icon-plus slot="start"></icon-plus>
        </ui-button>
      </div>
    `
  }
}
