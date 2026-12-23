import { html } from 'lit'
import { customElement } from 'lit/decorators.js'
import { buttonClassName } from '@fex-design/components-styles/button'
import { Button, ButtonIcon } from '@fex-design/lit/primitive/button'
import { PlusIcon } from '@fex-design/lit/icons/plus'
import { ExampleElement } from './example-element'

const sizes = ['sm', 'md', 'lg', 'icon-sm', 'icon-md', 'icon-lg'] as const

@customElement('button-sizes-primitive-example')
export class SizesExample extends ExampleElement {
  protected override render(): unknown {
    return html`
      <div class="flex w-full flex-wrap items-center justify-center gap-x-6 gap-y-4">
        ${sizes.map(
          (size) => html`
            <primitive-button class="${buttonClassName({ size })}" aria-label="${size}">
              ${size.startsWith('icon')
                ? html`<primitive-button-icon><icon-plus></icon-plus></primitive-button-icon>`
                : size}
            </primitive-button>
          `,
        )}
        <primitive-button class="h-12 px-6 text-base">custom</primitive-button>
        <primitive-button class="size-12 px-0" aria-label="custom icon size">
          <primitive-button-icon><icon-plus></icon-plus></primitive-button-icon>
        </primitive-button>
      </div>
    `
  }
}
