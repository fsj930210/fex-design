import { html } from 'lit'
import { customElement } from 'lit/decorators.js'
import { buttonSpinnerClassName } from '@fex-design/components-styles/button'
import { Button, ButtonIcon } from '@fex-design/lit/primitive/button'
import { LoadingIcon } from '@fex-design/lit/icons/loading'
import { ExampleElement } from './example-element'

@customElement('button-loading-primitive-example')
export class LoadingExample extends ExampleElement {
  protected override render(): unknown {
    return html`
      <div class="grid gap-4">
        <div class="grid grid-cols-[7rem_1fr] items-center gap-4">
          <span class="text-sm font-medium">内置加载图标</span>
          <div class="flex flex-wrap items-center gap-3">
            <primitive-button disabled data-loading="true">
              <primitive-button-icon>
                <icon-loading class="inline-flex shrink-0 ${buttonSpinnerClassName}">
                </icon-loading>
              </primitive-button-icon>
              Saving
            </primitive-button>
            <primitive-button disabled data-loading="true">
              Publishing
              <primitive-button-icon placement="end">
                <icon-loading class="inline-flex shrink-0 ${buttonSpinnerClassName}">
                </icon-loading>
              </primitive-button-icon>
            </primitive-button>
            <primitive-button variant="outlined" disabled data-loading="true">
              <primitive-button-icon>
                <icon-loading class="inline-flex shrink-0 ${buttonSpinnerClassName}">
                </icon-loading>
              </primitive-button-icon>
              Loading
            </primitive-button>
          </div>
        </div>
        <div class="grid grid-cols-[7rem_1fr] items-center gap-4">
          <span class="text-sm font-medium">自定义加载图标</span>
          <primitive-button class="w-fit" disabled data-loading="true">
            <primitive-button-icon>
              <span class="animate-pulse">•••</span>
            </primitive-button-icon>
            Uploading
          </primitive-button>
        </div>
      </div>
    `
  }
}
