import { html } from 'lit'
import { customElement } from 'lit/decorators.js'
import { Button } from '@fex-design/lit/ui/button'
import { ExampleElement } from './example-element'

@customElement('button-loading-ui-example')
export class LoadingExample extends ExampleElement {
  protected override render(): unknown {
    return html`
      <div class="grid gap-4">
        <div class="grid grid-cols-[7rem_1fr] items-center gap-4">
          <span class="text-sm font-medium">内置加载图标</span>
          <div class="flex flex-wrap items-center gap-3">
            <ui-button loading>Saving</ui-button>
            <ui-button loading icon-placement="end">Publishing</ui-button>
            <ui-button loading variant="outlined">Loading</ui-button>
          </div>
        </div>
        <div class="grid grid-cols-[7rem_1fr] items-center gap-4">
          <span class="text-sm font-medium">自定义加载图标</span>
          <ui-button class="w-fit" loading>
            <span slot="loading-indicator" class="animate-pulse">•••</span>
            Uploading
          </ui-button>
        </div>
      </div>
    `
  }
}
